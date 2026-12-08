import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import {
  Package, ShoppingCart, TrendingUp, AlertCircle, CheckCircle2,
 Edit2, Plus, LogOut, KeyRound, RefreshCw, Search,
  X, Boxes, SlidersHorizontal,
  Bell, Mail, Trash2
} from "lucide-react";
import {
  fetchWooOrders, updateWooOrderStatus,
  fetchWooProducts, updateWooProductPrice, updateWooProductStock,
  updateWooProduct, createWooProduct
} from "../../services/wooAdminService";
import {
  fetchWaitlist, updateWaitlistStatus, deleteWaitlistEntry
} from "../../services/waitlistService";
import ProductEditDrawer from "../../components/admin/ProductEditDrawer";
import "./adminStyle.css";

const STATUS_LABELS = {
  pending: { label: "Oczekuje na płatność", color: "badgeWarning" },
  processing: { label: "W realizacji (Opłacone)", color: "badgeInfo" },
  on_hold: { label: "Wstrzymane", color: "badgeWarning" },
  completed: { label: "Zrealizowane / Wysłane", color: "badgeSuccess" },
  cancelled: { label: "Anulowane", color: "badgeDanger" },
  refunded: { label: "Zwrócone", color: "badgeDanger" },
};

function Admin() {
  const [keys, setKeys] = useState(() => {
    const saved = localStorage.getItem("kolonaki_admin_keys");
    return saved ? JSON.parse(saved) : null;
  });

  const [inputKey, setInputKey] = useState("");
  const [inputSecret, setInputSecret] = useState("");
  const [activeTab, setActiveTab] = useState("orders");

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [waitlistSearch, setWaitlistSearch] = useState("");
  const [waitlistProductFilter, setWaitlistProductFilter] = useState("all");

  const [editingPriceId, setEditingPriceId] = useState(null);
  const [tempPrice, setTempPrice] = useState("");

  const [editingStockId, setEditingStockId] = useState(null);
  const [tempStock, setTempStock] = useState("");

  const [editingProduct, setEditingProduct] = useState(null);
  const [saveToast, setSaveToast] = useState(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    regular_price: "",
    stock_quantity: "",
    description: "",
  });

  const handleLogin = (e) => {
    e.preventDefault();
    if (!inputKey.trim() || !inputSecret.trim()) return;
    const creds = { consumerKey: inputKey.trim(), consumerSecret: inputSecret.trim() };
    setKeys(creds);
    localStorage.setItem("kolonaki_admin_keys", JSON.stringify(creds));
  };

  const handleLogout = () => {
    setKeys(null);
    localStorage.removeItem("kolonaki_admin_keys");
    setOrders([]);
    setProducts([]);
    setWaitlist([]);
  };

  const loadData = async () => {
    if (!keys) return;
    setLoading(true);
    try {
      const [ordersData, productsData, waitlistData] = await Promise.all([
        fetchWooOrders(keys),
        fetchWooProducts(keys),
        fetchWaitlist(keys).catch(() => []),
      ]);
      setOrders(ordersData);
      setProducts(productsData);
      setWaitlist(waitlistData);
    } catch (err) {
      console.error(err);
      alert("Błąd autoryzacji. Sprawdź poprawność kluczy API.");
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (keys) {
      loadData();
    }
  }, [keys]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateWooOrderStatus(orderId, newStatus, keys);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch {
      alert("Nie udało się zaktualizować statusu.");
    }
  };

  const handleSavePrice = async (productId) => {
    const normalized = String(tempPrice).replace(",", ".").trim();
    const numericPrice = parseFloat(normalized);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      alert("Podaj poprawną cenę brutto.");
      return;
    }
    try {
      const updated = await updateWooProductPrice(productId, numericPrice.toFixed(2), keys);
      const savedPrice = updated?.price || updated?.regular_price || numericPrice.toFixed(2);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, price: savedPrice, regular_price: updated?.regular_price || savedPrice }
            : p
        )
      );
      setEditingPriceId(null);
    } catch {
      alert("Nie udało się zaktualizować ceny brutto.");
    }
  };

  const handleSaveStock = async (productId) => {
    try {
      const updated = await updateWooProductStock(productId, tempStock, keys);
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                manage_stock: updated.manage_stock,
                stock_quantity: updated.stock_quantity,
                stock_status: updated.stock_status,
              }
            : p
        )
      );
      setEditingStockId(null);
    } catch {
      alert("Nie udało się zaktualizować stanu magazynowego.");
    }
  };

  const handleWaitlistStatusChange = async (entryId, nextStatus) => {
    try {
      await updateWaitlistStatus(entryId, nextStatus, keys);
      setWaitlist((prev) =>
        prev.map((item) => (item.id === entryId ? { ...item, status: nextStatus } : item))
      );
    } catch {
      alert("Nie udało się zaktualizować statusu na liście oczekujących.");
    }
  };

  const handleDeleteWaitlistEntry = async (entryId) => {
    try {
      await deleteWaitlistEntry(entryId, keys);
      setWaitlist((prev) => prev.filter((item) => item.id !== entryId));
    } catch {
      alert("Nie udało się usunąć wpisu z listy oczekujących.");
    }
  };

  const handleSaveProductDetails = async (product, formData) => {
    const updated = await updateWooProduct(product.id, formData, product.meta_data, keys);
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, ...updated } : p))
    );
    setEditingProduct(null);
    setSaveToast(`Zapisano zmiany dla produktu „${updated.name || formData.name}”.`);
    setTimeout(() => setSaveToast(null), 4000);
  };

  const handleCreateProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: newProduct.name,
        regular_price: newProduct.regular_price,
        description: newProduct.description,
      };
      if (newProduct.stock_quantity !== "") {
        payload.manage_stock = true;
        payload.stock_quantity = parseInt(newProduct.stock_quantity, 10);
        payload.stock_status = parseInt(newProduct.stock_quantity, 10) > 0 ? "instock" : "outofstock";
      }
      const created = await createWooProduct(payload, keys);
      setProducts((prev) => [created, ...prev]);
      setIsAddModalOpen(false);
      setNewProduct({ name: "", regular_price: "", stock_quantity: "", description: "" });
    } catch {
      alert("Błąd podczas dodawania produktu.");
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
    .reduce((sum, o) => sum + parseFloat(o.total || 0), 0);

  const pendingOrders = orders.filter(
    (o) => o.status === "processing" || o.status === "pending"
  );

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const customer = `${o.billing?.first_name} ${o.billing?.last_name}`.toLowerCase();
    return o.id.toString().includes(q) || customer.includes(q) || o.billing?.phone?.includes(q);
  });

  const waitingCount = waitlist.filter((entry) => entry.status === "waiting").length;

  const waitlistProductOptions = Array.from(
    new Set(waitlist.map((entry) => entry.productName).filter(Boolean))
  );

  const filteredWaitlist = waitlist.filter((entry) => {
    const matchesProduct =
      waitlistProductFilter === "all" || entry.productName === waitlistProductFilter;
    const q = waitlistSearch.trim().toLowerCase();
    if (!q) return matchesProduct;
    const fullName = `${entry.firstName} ${entry.lastName}`.toLowerCase();
    return (
      matchesProduct &&
      (fullName.includes(q) ||
        entry.email.toLowerCase().includes(q) ||
        entry.productName.toLowerCase().includes(q))
    );
  });

  if (!keys) {
    return (
      <div className="adminAuthPage">
        <Helmet>
          <title>Panel Zarządzania • Logowanie</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="adminAuthCard">
          <div className="authLogo">
            <KeyRound size={28} />
          </div>
          <h2>Panel Zarządzania Kolonaki</h2>
          <form onSubmit={handleLogin} className="authForm">
            <div className="authFormGroup">
              <label>Klucz klienta (Consumer Key):</label>
              <input
                type="text"
                required
                placeholder="ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
              />
            </div>
            <div className="authFormGroup">
              <label>Klucz tajny klienta (Consumer Secret):</label>
              <input
                type="password"
                required
                placeholder="cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={inputSecret}
                onChange={(e) => setInputSecret(e.target.value)}
              />
            </div>
            <button type="submit" className="btnAuthSubmit">
              Zaloguj do Panelu
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="adminDashboard">
      <Helmet>
        <title>Panel Zarządzania • Kolonaki</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <header className="dashboardHeader">
        <div className="dashboardHeaderLeft">
          <h1>Centrum Zarządzania Sklepem</h1>
        </div>
        <div className="dashboardHeaderRight">
          <button onClick={loadData} className="btnHeaderAction" disabled={loading}>
            <RefreshCw size={16} className={loading ? "spin" : ""} />
            <span>Odśwież</span>
          </button>
          <button onClick={handleLogout} className="btnHeaderLogout">
            <LogOut size={16} />
            <span>Wyloguj</span>
          </button>
        </div>
      </header>

      <div className="bentoKpiGrid">
        <div className="bentoCard kpiCard">
          <div className="kpiIconWrap kpiWarning">
            <AlertCircle size={22} />
          </div>
          <div>
            <span className="kpiLabel">Do wysłania / Opłacone</span>
            <h3 className="kpiVal">{pendingOrders.length}</h3>
          </div>
        </div>

        <div className="bentoCard kpiCard">
          <div className="kpiIconWrap kpiSuccess">
            <TrendingUp size={22} />
          </div>
          <div>
            <span className="kpiLabel">Przychód łączny (brutto)</span>
            <h3 className="kpiVal">{totalRevenue.toFixed(2).replace(".", ",")} zł</h3>
          </div>
        </div>

        <div className="bentoCard kpiCard">
          <div className="kpiIconWrap kpiInfo">
            <Package size={22} />
          </div>
          <div>
            <span className="kpiLabel">Wszystkie zamówienia</span>
            <h3 className="kpiVal">{orders.length}</h3>
          </div>
        </div>

        <div className="bentoCard kpiCard">
          <div className="kpiIconWrap kpiNeutral">
            <ShoppingCart size={22} />
          </div>
          <div>
            <span className="kpiLabel">Produkty w ofercie</span>
            <h3 className="kpiVal">{products.length}</h3>
          </div>
        </div>
      </div>

      <div className="bentoMainSection">
        <div className="bentoNavigation">
          <button
            className={`tabNavBtn ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <Package size={18} />
            <span>Zamówienia ({orders.length})</span>
          </button>
          <button
            className={`tabNavBtn ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            <ShoppingCart size={18} />
            <span>Produkty & Ceny ({products.length})</span>
          </button>
          <button
            className={`tabNavBtn ${activeTab === "waitlist" ? "active" : ""}`}
            onClick={() => setActiveTab("waitlist")}
          >
            <Bell size={18} />
            <span>Lista oczekujących ({waitingCount})</span>
          </button>
        </div>

        {activeTab === "orders" && (
          <div className="bentoCard tabContentCard">
            <div className="tableControls">
              <div className="searchBarWrap">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Szukaj po numerze zamówienia, kliencie lub telefonie..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="tableResponsiveWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Nr</th>
                    <th>Klient & Kontakt</th>
                    <th>Dostawa / Paczkomat</th>
                    <th>Produkty</th>
                    <th>Wartość brutto</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => {
                    const statusConfig = STATUS_LABELS[order.status] || {
                      label: order.status,
                      color: "badgeNeutral",
                    };
                    const isPaczkomat = order.shipping_lines?.some((s) =>
                      s.method_title?.toLowerCase().includes("paczkomat") ||
                      s.method_id?.includes("easypack")
                    );

                    return (
                      <tr key={order.id}>
                        <td className="orderIdCell">
                          <strong>#{order.id}</strong>
                          <span className="orderDate">
                            {new Date(order.date_created).toLocaleDateString("pl-PL")}
                          </span>
                        </td>
                        <td>
                          <div className="customerCell">
                            <span className="customerName">
                              {order.billing?.first_name} {order.billing?.last_name}
                            </span>
                            <span className="customerDetail">{order.billing?.phone}</span>
                            <span className="customerDetail">{order.billing?.email}</span>
                          </div>
                        </td>
                        <td>
                          <div className="deliveryCell">
                            <span className="deliveryMethod">
                              {order.shipping_lines?.[0]?.method_title || "Dostawa"}
                            </span>
                            {order.customer_note && (
                              <span className="deliveryNote" title={order.customer_note}>
                                {order.customer_note}
                              </span>
                            )}
                            {order.shipping?.address_1 && !order.customer_note && (
                              <span className="deliveryAddress">
                                {order.shipping?.address_1}, {order.shipping?.city}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="itemsListCell">
                            {order.line_items?.map((item) => (
                              <span key={item.id} className="orderItemBadge">
                                {item.quantity}x {item.name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="orderTotalCell">
                          <div className="priceCellStack">
                            <strong>{parseFloat(order.total).toFixed(2).replace(".", ",")} zł</strong>
                            <span className="priceVatLabel">brutto (z VAT)</span>
                          </div>
                        </td>
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`statusSelect ${statusConfig.color}`}
                          >
                            <option value="pending">Oczekuje na płatność</option>
                            <option value="processing">W realizacji (Opłacone)</option>
                            <option value="completed">Zrealizowane / Wysłane</option>
                            <option value="cancelled">Anulowane</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan="6" className="tableEmptyState">
                        Brak zamówień spełniających kryteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <div className="bentoCard tabContentCard">
            {saveToast && (
              <div className="adminSuccessToast" role="status">
                <CheckCircle2 size={16} />
                <span>{saveToast}</span>
              </div>
            )}
            <div className="tableControls">
              <h3>Zarządzanie Cennikiem (brutto) & Asortymentem</h3>
              <button onClick={() => setIsAddModalOpen(true)} className="btnAddProduct">
                <Plus size={16} />
                <span>Dodaj nowy produkt</span>
              </button>
            </div>

            <div className="tableResponsiveWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Produkt</th>
                    <th>Cena brutto (z VAT)</th>
                    <th>Stan magazynowy</th>
                    <th>Akcja</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isEditingPrice = editingPriceId === product.id;
                    const isEditingStock = editingStockId === product.id;
                    const hasStock = product.manage_stock
                      ? (product.stock_quantity ?? 0) > 0
                      : product.stock_status !== "outofstock";

                    return (
                      <tr key={product.id}>
                        <td className="productRowTitle">
                          <div className="productAdminInfo">
                            {product.images?.[0]?.src && (
                              <img
                                src={product.images[0].src}
                                alt={product.name}
                                className="productThumb"
                              />
                            )}
                            <div>
                              <strong>{product.name}</strong>
                              <span className="productSlug">Slug: {product.slug}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          {isEditingPrice ? (
                            <div className="priceEditRow">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                className="priceInput"
                                value={tempPrice}
                                onChange={(e) => setTempPrice(e.target.value)}
                                autoFocus
                              />
                              <span className="unitLabel">zł brutto</span>
                            </div>
                          ) : (
                            <div className="priceCellStack">
                              <strong className="productDisplayPrice">
                                {parseFloat(product.price || 0).toFixed(2).replace(".", ",")} zł
                              </strong>
                              <span className="priceVatLabel">brutto (z VAT)</span>
                            </div>
                          )}
                        </td>
                        <td>
                          {isEditingStock ? (
                            <div className="stockEditRow">
                              <input
                                type="number"
                                min="0"
                                step="1"
                                className="stockInput"
                                placeholder="Ilość szt."
                                value={tempStock}
                                onChange={(e) => setTempStock(e.target.value)}
                                autoFocus
                              />
                              <span className="unitLabel">szt.</span>
                            </div>
                          ) : (
                            <div className="stockStatusWrap">
                              <span className={`stockBadge ${hasStock ? "inStock" : "outOfStock"}`}>
                                {product.manage_stock
                                  ? `${product.stock_quantity ?? 0} szt.`
                                  : product.stock_status === "outofstock"
                                  ? "Brak na stanie"
                                  : "Nieograniczony"}
                              </span>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="productActionsCell">
                            {isEditingPrice ? (
                              <div className="actionButtons">
                                <button
                                  onClick={() => handleSavePrice(product.id)}
                                  className="btnSavePrice"
                                >
                                  Zapisz cenę
                                </button>
                                <button
                                  onClick={() => setEditingPriceId(null)}
                                  className="btnCancelPrice"
                                >
                                  Anuluj
                                </button>
                              </div>
                            ) : isEditingStock ? (
                              <div className="actionButtons">
                                <button
                                  onClick={() => handleSaveStock(product.id)}
                                  className="btnSaveStock"
                                >
                                  Zapisz stan
                                </button>
                                <button
                                  onClick={() => setEditingStockId(null)}
                                  className="btnCancelPrice"
                                >
                                  Anuluj
                                </button>
                              </div>
                            ) : (
                              <div className="actionButtonGroup">
                                <button
                                  onClick={() => {
                                    setEditingPriceId(null);
                                    setEditingStockId(null);
                                    setEditingProduct(product);
                                  }}
                                  className="btnEditFullProduct"
                                  title="Edytuj produkt i profil sensoryczny"
                                >
                                  <SlidersHorizontal size={13} />
                                  <span>Edytuj</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingPriceId(product.id);
                                    setTempPrice(product.price || product.regular_price || "");
                                    setEditingStockId(null);
                                  }}
                                  className="btnEditPrice"
                                  title="Zmień cenę brutto"
                                >
                                  <Edit2 size={13} />
                                  <span>Cena brutto</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingStockId(product.id);
                                    setTempStock(
                                      product.manage_stock && product.stock_quantity !== null
                                        ? String(product.stock_quantity)
                                        : ""
                                    );
                                    setEditingPriceId(null);
                                  }}
                                  className="btnEditStock"
                                  title="Ustal stan magazynowy"
                                >
                                  <Boxes size={13} />
                                  <span>Stan</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "waitlist" && (
          <div className="bentoCard tabContentCard">
            <div className="tableControls waitlistControls">
              <div className="searchBarWrap">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Szukaj po imieniu, nazwisku, e-mailu lub produkcie..."
                  value={waitlistSearch}
                  onChange={(e) => setWaitlistSearch(e.target.value)}
                />
              </div>
              <select
                className="waitlistFilterSelect"
                value={waitlistProductFilter}
                onChange={(e) => setWaitlistProductFilter(e.target.value)}
                aria-label="Filtruj po produkcie"
              >
                <option value="all">Wszystkie produkty ({waitlist.length})</option>
                {waitlistProductOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="tableResponsiveWrap">
              <table className="adminTable">
                <thead>
                  <tr>
                    <th>Klient</th>
                    <th>E-mail</th>
                    <th>Produkt</th>
                    <th>Data zapisu</th>
                    <th>Status</th>
                    <th>Akcja</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWaitlist.map((entry) => {
                    const isWaiting = entry.status === "waiting";
                    const mailSubject = encodeURIComponent(
                      `${entry.productName} ponownie dostępna w Kolonaki`
                    );
                    const mailBody = encodeURIComponent(
                      `Dzień dobry ${entry.firstName},\n\nProdukt ${entry.productName}, na który czekałeś/aś, wrócił właśnie do sprzedaży w naszym sklepie: https://kolonaki.pl/sklep\n\nPozdrawiamy,\nZespół Kolonaki`
                    );

                    return (
                      <tr key={entry.id}>
                        <td>
                          <div className="customerCell">
                            <span className="customerName">
                              {entry.firstName} {entry.lastName}
                            </span>
                          </div>
                        </td>
                        <td>
                          <a
                            href={`mailto:${entry.email}?subject=${mailSubject}&body=${mailBody}`}
                            className="waitlistEmailLink"
                            title="Wyślij wiadomość e-mail"
                          >
                            <Mail size={14} />
                            <span>{entry.email}</span>
                          </a>
                        </td>
                        <td>
                          <div className="waitlistProductCell">
                            <strong>{entry.productName}</strong>
                            <span className="productSlug">Ilość: {entry.quantity || 1} szt.</span>
                          </div>
                        </td>
                        <td>
                          <span className="orderDate">
                            {new Date(entry.createdAt).toLocaleString("pl-PL", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                        </td>
                        <td>
                          <select
                            value={entry.status}
                            onChange={(e) => handleWaitlistStatusChange(entry.id, e.target.value)}
                            className={`statusSelect ${isWaiting ? "badgeWarning" : "badgeSuccess"}`}
                          >
                            <option value="waiting">Oczekuje</option>
                            <option value="notified">Powiadomiono</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDeleteWaitlistEntry(entry.id)}
                            className="btnDeleteWaitlist"
                            title="Usuń z listy oczekujących"
                            aria-label={`Usuń wpis ${entry.firstName} ${entry.lastName}`}
                          >
                            <Trash2 size={14} />
                            <span>Usuń</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredWaitlist.length === 0 && (
                    <tr>
                      <td colSpan="6" className="tableEmptyState">
                        Brak zgłoszeń na liście oczekujących.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {editingProduct && (
        <ProductEditDrawer
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleSaveProductDetails}
        />
      )}

      {isAddModalOpen && (
        <div className="adminModalOverlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="adminModalCard" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h3>Dodaj nowy produkt do sklepu</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="modalCloseBtn">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProductSubmit} className="modalForm">
              <div className="authFormGroup">
                <label>Nazwa produktu:</label>
                <input
                  type="text"
                  required
                  placeholder="np. Oliwa Kalamata Extra Virgin 500ml"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>
              <div className="authFormGroup">
                <label>Cena brutto (zł, z VAT):</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="np. 89.00"
                  value={newProduct.regular_price}
                  onChange={(e) => setNewProduct({ ...newProduct, regular_price: e.target.value })}
                />
              </div>
              <div className="authFormGroup">
                <label>Stan magazynowy (ilość sztuk, opcjonalnie):</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="np. 50 (zostaw puste dla nielimitowanego)"
                  value={newProduct.stock_quantity}
                  onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: e.target.value })}
                />
              </div>
              <div className="authFormGroup">
                <label>Krótki opis:</label>
                <textarea
                  rows={3}
                  placeholder="Krótki opis produktu i specyfikacja..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btnAuthSubmit">
                Utwórz produkt w WooCommerce
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
