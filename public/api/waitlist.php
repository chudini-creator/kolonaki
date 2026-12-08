<?php
header("Content-Type: application/json; charset=UTF-8");

$allowedOrigins = [
  "https://kolonaki.pl",
  "https://www.kolonaki.pl",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

$origin = $_SERVER["HTTP_ORIGIN"] ?? "";
if (in_array($origin, $allowedOrigins, true)) {
  header("Access-Control-Allow-Origin: " . $origin);
} else {
  header("Access-Control-Allow-Origin: https://kolonaki.pl");
}
header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(204);
  exit;
}

function getStoragePath() {
  $outsideWebroot = dirname(__DIR__, 2) . "/kolonaki-waitlist.json";
  $parentDir = dirname($outsideWebroot);
  if (is_dir($parentDir) && is_writable($parentDir)) {
    return $outsideWebroot;
  }
  return __DIR__ . "/.waitlist-data.json";
}

function readEntries($path) {
  if (!file_exists($path)) {
    return [];
  }
  $raw = file_get_contents($path);
  if ($raw === false || trim($raw) === "") {
    return [];
  }
  $decoded = json_decode($raw, true);
  return is_array($decoded) ? $decoded : [];
}

function writeEntries($path, $entries) {
  $json = json_encode(array_values($entries), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
  return file_put_contents($path, $json, LOCK_EX) !== false;
}

function getAuthorizationHeader() {
  if (!empty($_SERVER["HTTP_AUTHORIZATION"])) {
    return trim($_SERVER["HTTP_AUTHORIZATION"]);
  }
  if (!empty($_SERVER["REDIRECT_HTTP_AUTHORIZATION"])) {
    return trim($_SERVER["REDIRECT_HTTP_AUTHORIZATION"]);
  }
  if (function_exists("apache_request_headers")) {
    $headers = apache_request_headers();
    foreach ($headers as $key => $value) {
      if (strtolower($key) === "authorization") {
        return trim($value);
      }
    }
  }
  return "";
}

function verifyAdminAuth() {
  $authHeader = getAuthorizationHeader();
  if (stripos($authHeader, "Basic ") !== 0) {
    return false;
  }

  $ch = curl_init("https://admin.kolonaki.pl/wp-json/wc/v3/products?per_page=1");
  curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
  curl_setopt($ch, CURLOPT_TIMEOUT, 10);
  curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: " . $authHeader,
    "Accept: application/json"
  ]);
  curl_exec($ch);
  $statusCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);

  return $statusCode === 200;
}

function sendJson($data, $statusCode = 200) {
  http_response_code($statusCode);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

$method = $_SERVER["REQUEST_METHOD"];
$storagePath = getStoragePath();

if ($method === "POST") {
  $payload = json_decode(file_get_contents("php://input"), true);
  if (!is_array($payload)) {
    sendJson(["error" => "Nieprawidłowe dane formularza."], 400);
  }

  $firstName = trim((string)($payload["firstName"] ?? ""));
  $lastName = trim((string)($payload["lastName"] ?? ""));
  $email = trim((string)($payload["email"] ?? ""));
  $productId = trim((string)($payload["productId"] ?? ""));
  $productName = trim((string)($payload["productName"] ?? ""));
  $productSlug = trim((string)($payload["productSlug"] ?? ""));
  $quantity = max(1, min(99, (int)($payload["quantity"] ?? 1)));

  if ($firstName === "" || $lastName === "") {
    sendJson(["error" => "Podaj imię i nazwisko."], 400);
  }
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson(["error" => "Podaj poprawny adres e-mail."], 400);
  }
  if ($productName === "") {
    sendJson(["error" => "Brak informacji o produkcie."], 400);
  }

  $entries = readEntries($storagePath);
  $now = gmdate("c");

  foreach ($entries as &$existing) {
    if (
      strtolower($existing["email"]) === strtolower($email) &&
      $existing["productSlug"] === $productSlug &&
      $existing["status"] === "waiting"
    ) {
      $existing["firstName"] = $firstName;
      $existing["lastName"] = $lastName;
      $existing["quantity"] = $quantity;
      $existing["createdAt"] = $now;
      if (!writeEntries($storagePath, $entries)) {
        sendJson(["error" => "Błąd zapisu na serwerze."], 500);
      }
      sendJson(["entry" => $existing, "updated" => true], 200);
    }
  }
  unset($existing);

  $newEntry = [
    "id" => "wl_" . bin2hex(random_bytes(8)),
    "firstName" => $firstName,
    "lastName" => $lastName,
    "email" => $email,
    "productId" => $productId,
    "productName" => $productName,
    "productSlug" => $productSlug,
    "quantity" => $quantity,
    "status" => "waiting",
    "createdAt" => $now
  ];

  array_unshift($entries, $newEntry);

  if (!writeEntries($storagePath, $entries)) {
    sendJson(["error" => "Błąd zapisu na serwerze."], 500);
  }

  sendJson(["entry" => $newEntry], 201);
}

if (!verifyAdminAuth()) {
  sendJson(["error" => "Brak autoryzacji."], 401);
}

if ($method === "GET") {
  $entries = readEntries($storagePath);
  sendJson(["entries" => $entries], 200);
}

if ($method === "PATCH") {
  $payload = json_decode(file_get_contents("php://input"), true);
  $entryId = trim((string)($payload["id"] ?? ""));
  $status = trim((string)($payload["status"] ?? ""));

  if ($entryId === "" || !in_array($status, ["waiting", "notified"], true)) {
    sendJson(["error" => "Nieprawidłowe parametry aktualizacji."], 400);
  }

  $entries = readEntries($storagePath);
  $found = false;
  foreach ($entries as &$item) {
    if ($item["id"] === $entryId) {
      $item["status"] = $status;
      $found = true;
      break;
    }
  }
  unset($item);

  if (!$found) {
    sendJson(["error" => "Nie znaleziono wpisu."], 404);
  }

  if (!writeEntries($storagePath, $entries)) {
    sendJson(["error" => "Błąd zapisu na serwerze."], 500);
  }

  sendJson(["success" => true, "id" => $entryId, "status" => $status], 200);
}

if ($method === "DELETE") {
  $entryId = trim((string)($_GET["id"] ?? ""));
  if ($entryId === "") {
    $payload = json_decode(file_get_contents("php://input"), true);
    $entryId = trim((string)($payload["id"] ?? ""));
  }

  if ($entryId === "") {
    sendJson(["error" => "Brak identyfikatora wpisu."], 400);
  }

  $entries = readEntries($storagePath);
  $filtered = array_filter($entries, function ($item) use ($entryId) {
    return ($item["id"] ?? "") !== $entryId;
  });

  if (!writeEntries($storagePath, $filtered)) {
    sendJson(["error" => "Błąd zapisu na serwerze."], 500);
  }

  sendJson(["success" => true, "id" => $entryId], 200);
}

sendJson(["error" => "Nieobsługiwana metoda HTTP."], 405);
