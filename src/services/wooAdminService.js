import {
  KOLONAKI_META_KEY,
  sanitizeSensoryProfile,
  sanitizeTastingNotes
} from "../data/productsCatalog";

const WP_API_BASE = "https://admin.kolonaki.pl/wp-json/wc/v3";

export const getAuthHeaders = (consumerKey, consumerSecret) => {
  const token = btoa(`${consumerKey}:${consumerSecret}`);
  return {
    "Content-Type": "application/json",
    "Authorization": `Basic ${token}`,
  };
};

export async function fetchWooOrders(keys) {
  const res = await fetch(`${WP_API_BASE}/orders?per_page=50`, {
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
  });
  if (!res.ok) throw new Error("Błąd pobierania zamówień z WooCommerce");
  return res.json();
}

export async function updateWooOrderStatus(orderId, status, keys) {
  const res = await fetch(`${WP_API_BASE}/orders/${orderId}`, {
    method: "PUT",
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Nie udało się zaktualizować statusu zamówienia");
  return res.json();
}

export async function fetchWooProducts(keys) {
  const res = await fetch(`${WP_API_BASE}/products?per_page=50`, {
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
  });
  if (!res.ok) throw new Error("Błąd pobierania produktów");
  return res.json();
}

export async function updateWooProductPrice(productId, regularPrice, keys) {
  const res = await fetch(`${WP_API_BASE}/products/${productId}`, {
    method: "PUT",
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
    body: JSON.stringify({ regular_price: String(regularPrice) }),
  });
  if (!res.ok) throw new Error("Błąd aktualizacji ceny produktu");
  return res.json();
}

export async function updateWooProductStock(productId, stockQuantity, keys) {
  const parsedQty = stockQuantity === "" || stockQuantity === null ? null : parseInt(stockQuantity, 10);
  const bodyPayload = parsedQty === null
    ? { manage_stock: false, stock_status: "instock" }
    : {
        manage_stock: true,
        stock_quantity: Math.max(0, parsedQty),
        stock_status: Math.max(0, parsedQty) > 0 ? "instock" : "outofstock"
      };

  const res = await fetch(`${WP_API_BASE}/products/${productId}`, {
    method: "PUT",
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
    body: JSON.stringify(bodyPayload),
  });
  if (!res.ok) throw new Error("Błąd aktualizacji stanu magazynowego");
  return res.json();
}

export async function updateWooProduct(productId, formData, existingMetaData, keys) {
  const normalizedPrice = String(formData.regular_price ?? "").replace(",", ".").trim();
  const parsedPrice = parseFloat(normalizedPrice);
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw new Error("Niepoprawna cena brutto");
  }

  const parsedStock =
    formData.stock_quantity === "" || formData.stock_quantity === null || formData.stock_quantity === undefined
      ? null
      : parseInt(formData.stock_quantity, 10);

  const stockPayload =
    parsedStock === null || Number.isNaN(parsedStock)
      ? { manage_stock: false, stock_status: "instock" }
      : {
          manage_stock: true,
          stock_quantity: Math.max(0, parsedStock),
          stock_status: Math.max(0, parsedStock) > 0 ? "instock" : "outofstock"
        };

  const cleanMetaPayload = {
    name: String(formData.name || "").trim(),
    variety: String(formData.variety || "").trim(),
    tagline: String(formData.tagline || "").trim(),
    description: String(formData.description || "").trim(),
    volume: String(formData.volume || "").trim(),
    acidity: String(formData.acidity || "").trim(),
    harvest: String(formData.harvest || "").trim(),
    origin: String(formData.origin || "").trim(),
    tastingNotes: sanitizeTastingNotes(formData.tastingNotes) || [],
    sensoryProfile: sanitizeSensoryProfile(formData.sensoryProfile) || []
  };

  const existingEntry = Array.isArray(existingMetaData)
    ? existingMetaData.find((entry) => entry?.key === KOLONAKI_META_KEY)
    : null;

  const metaEntry = existingEntry?.id
    ? { id: existingEntry.id, key: KOLONAKI_META_KEY, value: JSON.stringify(cleanMetaPayload) }
    : { key: KOLONAKI_META_KEY, value: JSON.stringify(cleanMetaPayload) };

  const bodyPayload = {
    name: cleanMetaPayload.name,
    regular_price: parsedPrice.toFixed(2),
    description: cleanMetaPayload.description,
    short_description: cleanMetaPayload.tagline,
    ...stockPayload,
    meta_data: [metaEntry]
  };

  const res = await fetch(`${WP_API_BASE}/products/${productId}`, {
    method: "PUT",
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
    body: JSON.stringify(bodyPayload),
  });
  if (!res.ok) throw new Error("Błąd zapisu danych produktu w WooCommerce");
  return res.json();
}

export async function createWooProduct(productData, keys) {
  const res = await fetch(`${WP_API_BASE}/products`, {
    method: "POST",
    headers: getAuthHeaders(keys.consumerKey, keys.consumerSecret),
    body: JSON.stringify(productData),
  });
  if (!res.ok) throw new Error("Błąd tworzenia produktu");
  return res.json();
}
