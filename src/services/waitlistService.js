import { getAuthHeaders } from "./wooAdminService";

const WAITLIST_API_URL = "/api/waitlist.php";
const WAITLIST_LOCAL_KEY = "kolonaki_waitlist_entries_v1";
const FORMSPREE_URL = "https://formspree.io/f/mbgjogwe";

function readLocalWaitlist() {
  try {
    const raw = localStorage.getItem(WAITLIST_LOCAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalWaitlist(entries) {
  try {
    localStorage.setItem(WAITLIST_LOCAL_KEY, JSON.stringify(entries));
  } catch {
    return;
  }
}

async function parseJsonIfPhpExecuted(res) {
  const contentType = res.headers.get("content-type") || "";
  const text = await res.text();
  if (!contentType.includes("application/json") || text.trim().startsWith("<?php")) {
    return { isPhpUnavailable: true, data: null };
  }
  try {
    return { isPhpUnavailable: false, data: JSON.parse(text) };
  } catch {
    return { isPhpUnavailable: true, data: null };
  }
}

export async function addToWaitlist({ firstName, lastName, email, product, quantity = 1 }) {
  const payload = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    productId: product.id || String(product.wpDatabaseId || ""),
    productName: product.name,
    productSlug: product.slug || product.id,
    quantity: Math.max(1, Number(quantity) || 1)
  };

  let savedEntry = null;

  try {
    const res = await fetch(WAITLIST_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const parsed = await parseJsonIfPhpExecuted(res);

    if (!parsed.isPhpUnavailable) {
      if (!res.ok) {
        throw new Error(parsed.data?.error || "Nie udało się zapisać na listę oczekujących.");
      }
      savedEntry = parsed.data.entry;
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes("Failed to fetch")) {
      throw err;
    }
  }

  if (!savedEntry) {
    const entries = readLocalWaitlist();
    const now = new Date().toISOString();
    const existingIndex = entries.findIndex(
      (item) =>
        item.email.toLowerCase() === payload.email.toLowerCase() &&
        item.productSlug === payload.productSlug &&
        item.status === "waiting"
    );

    if (existingIndex > -1) {
      const updated = {
        ...entries[existingIndex],
        firstName: payload.firstName,
        lastName: payload.lastName,
        quantity: payload.quantity,
        createdAt: now
      };
      entries[existingIndex] = updated;
      writeLocalWaitlist(entries);
      savedEntry = updated;
    } else {
      savedEntry = {
        id: `wl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        ...payload,
        status: "waiting",
        createdAt: now
      };
      writeLocalWaitlist([savedEntry, ...entries]);
    }
  }

  fetch(FORMSPREE_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      Temat: "Nowy zapis na listę oczekujących",
      Imię: payload.firstName,
      Nazwisko: payload.lastName,
      Email: payload.email,
      Produkt: payload.productName,
      Ilość: `${payload.quantity} szt.`
    })
  }).catch(() => null);

  return savedEntry;
}

export async function fetchWaitlist(keys) {
  try {
    const res = await fetch(WAITLIST_API_URL, {
      method: "GET",
      headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret)
    });
    const parsed = await parseJsonIfPhpExecuted(res);

    if (!parsed.isPhpUnavailable) {
      if (!res.ok) {
        throw new Error(parsed.data?.error || "Błąd pobierania listy oczekujących.");
      }
      return Array.isArray(parsed.data?.entries) ? parsed.data.entries : [];
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes("Failed to fetch")) {
      throw err;
    }
  }

  return readLocalWaitlist();
}

export async function updateWaitlistStatus(entryId, status, keys) {
  try {
    const res = await fetch(WAITLIST_API_URL, {
      method: "PATCH",
      headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
      body: JSON.stringify({ id: entryId, status })
    });
    const parsed = await parseJsonIfPhpExecuted(res);

    if (!parsed.isPhpUnavailable) {
      if (!res.ok) {
        throw new Error(parsed.data?.error || "Nie udało się zmienić statusu.");
      }
      return parsed.data;
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes("Failed to fetch")) {
      throw err;
    }
  }

  const entries = readLocalWaitlist().map((item) =>
    item.id === entryId ? { ...item, status } : item
  );
  writeLocalWaitlist(entries);
  return { success: true, id: entryId, status };
}

export async function deleteWaitlistEntry(entryId, keys) {
  try {
    const res = await fetch(`${WAITLIST_API_URL}?id=${encodeURIComponent(entryId)}`, {
      method: "DELETE",
      headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret)
    });
    const parsed = await parseJsonIfPhpExecuted(res);

    if (!parsed.isPhpUnavailable) {
      if (!res.ok) {
        throw new Error(parsed.data?.error || "Nie udało się usunąć wpisu.");
      }
      return parsed.data;
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes("Failed to fetch")) {
      throw err;
    }
  }

  const entries = readLocalWaitlist().filter((item) => item.id !== entryId);
  writeLocalWaitlist(entries);
  return { success: true, id: entryId };
}
