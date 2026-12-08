import React, { useState, useEffect } from "react";
import { ShoppingBag, Check, Plus, Minus } from "lucide-react";
import { useCart } from "../../context/CartContext";
import {
  WP_GRAPHQL_URL,
  LOCAL_PRODUCTS_META,
  SHOP_SECTIONS,
  mergeStorefrontProduct
} from "../../data/productsCatalog";
import WaitlistModal from "./WaitlistModal";
import "./productsShowcaseStyle.css";

function ProductsShowcase() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState(LOCAL_PRODUCTS_META);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState({});
  const [addedAnimation, setAddedAnimation] = useState({});

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(WP_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              {
                products {
                  nodes {
                    id
                    databaseId
                    name
                    slug
                    ... on SimpleProduct {
                      price
                      stockQuantity
                      stockStatus
                      manageStock
                      metaData {
                        key
                        value
                      }
                    }
                    image {
                      sourceUrl
                    }
                  }
                }
              }
            `
          })
        });

        const json = await res.json();
        const wpProducts = json.data?.products?.nodes || [];

        const mergedProducts = LOCAL_PRODUCTS_META.map((localMeta) => {
          const wpMatch = wpProducts.find((wp) => wp.slug === localMeta.slug);
          return mergeStorefrontProduct(localMeta, wpMatch);
        });

        setProducts(mergedProducts);

        const initialQty = {};
        mergedProducts.forEach(p => { initialQty[p.id] = 1; });
        setQuantities(initialQty);

      } catch (error) {
        console.error("Błąd pobierania produktów z WP:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const [stockMessages, setStockMessages] = useState({});
  const [waitlistProduct, setWaitlistProduct] = useState(null);

  const isProductOutOfStock = (product) => {
    const isManaged = product.manageStock || product.manage_stock;
    return (
      product.stockStatus === "OUT_OF_STOCK" ||
      product.stock_status === "outofstock" ||
      (isManaged && (product.stockQuantity ?? 0) <= 0)
    );
  };

  const handleQuantityChange = (product, delta) => {
    const isOutOfStock = isProductOutOfStock(product);
    const isManaged = product.manageStock || product.manage_stock;
    const maxStock =
      !isOutOfStock && isManaged && product.stockQuantity !== null
        ? product.stockQuantity
        : 20;

    setQuantities((prev) => {
      const current = prev[product.id] || 1;
      const next = current + delta;
      if (next < 1) return prev;
      if (!isOutOfStock && isManaged && next > maxStock) {
        setStockMessages((m) => ({
          ...m,
          [product.id]: `Dostępna maksymalna ilość: ${maxStock} szt.`
        }));
        setTimeout(() => {
          setStockMessages((m) => ({ ...m, [product.id]: null }));
        }, 3000);
        return prev;
      }
      return {
        ...prev,
        [product.id]: Math.min(20, next)
      };
    });
  };

  const handleAddToCart = (product) => {
    if (isProductOutOfStock(product)) {
      setWaitlistProduct(product);
      return;
    }

    const qtyToAdd = quantities[product.id] || 1;
    const result = addToCart(product, qtyToAdd);

    if (!result.success) {
      if (result.reason === "out_of_stock") {
        setWaitlistProduct(product);
        return;
      }
      setStockMessages((m) => ({
        ...m,
        [product.id]: result.message || "Brak wystarczającej ilości na stanie."
      }));
      setTimeout(() => {
        setStockMessages((m) => ({ ...m, [product.id]: null }));
      }, 3500);
      return;
    }

    setAddedAnimation((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedAnimation((prev) => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  const renderProductCard = (product) => {
    const stockMsg = stockMessages[product.id];
    const currentQty = quantities[product.id] || 1;
    const isJustAdded = addedAnimation[product.id];

    return (
      <article key={product.id} className="productCard">
        <div className="productImageWrapper">
          <div className="productImageGlow" />
          <img
            src={product.image}
            alt={product.name}
            className="productImage"
            loading="lazy"
          />
        </div>

        <div className="productCardContent">
          <div className="productHead">
            <span className="productVariety">{product.variety}</span>
            <h3 className="productName">{product.name}</h3>
            <p className="productTagline">{product.tagline}</p>
          </div>

          <p className="productDescription">{product.description}</p>

          <div className="productSpecsGrid">
            {product.volume && (
              <div className="specItem">
                <span className="specLabel">Pojemność:</span>
                <span className="specValue">{product.volume}</span>
              </div>
            )}
            {product.acidity && (
              <div className="specItem">
                <span className="specLabel">Kwasowość:</span>
                <span className="specValue">{product.acidity}</span>
              </div>
            )}
            <div className="specItem">
              <span className="specLabel">Pochodzenie:</span>
              <span className="specValue">{product.origin}</span>
            </div>
            <div className="specItem">
              <span className="specLabel">Zbiór:</span>
              <span className="specValue">{product.harvest}</span>
            </div>
            <div className="specItem">
              <span className="specLabel">Tłoczenie:</span>
              <span className="specValue">Na zimno (&le; 27&deg;C)</span>
            </div>
          </div>

          {product.sensoryProfile?.length > 0 && (
            <div className="tasteProfileContainer">
              <div className="tasteProfileHeader">
                <span className="tasteProfileTitle">Profil sensoryczny:</span>
              </div>
              {product.sensoryProfile.map((metric, idx) => (
                <div key={`${metric.label}-${idx}`} className="tasteBarRow">
                  <span className="tasteBarLabel">{metric.label}</span>
                  <div className="tasteBarTrack">
                    <div className="tasteBarFill" style={{ width: `${metric.value}%` }} />
                  </div>
                  <span className="tasteBarPercent">{metric.value}%</span>
                </div>
              ))}
            </div>
          )}

          {product.tastingNotes?.length > 0 && (
            <div className="tastingNotesWrapper">
              <span className="notesHeading">Nuty aromatyczne:</span>
              <div className="notesTags">
                {product.tastingNotes.map((note, idx) => (
                  <span key={idx} className="noteTag">
                    <Check size={12} className="noteCheck" />
                    {note}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="productPurchaseBlock">
            <div className="priceWrapper">
              <div className="priceAmountGroup">
                <span className="productPrice">{product.priceFormatted}</span>
                {product.price > 0 && (
                  <span className="priceVatNote">brutto (z VAT)</span>
                )}
              </div>
            </div>

            <div className="cartActionRow">
              <div className="quantitySelector" aria-label="Wybór ilości">
                <button
                  type="button"
                  className="qtyBtn"
                  onClick={() => handleQuantityChange(product, -1)}
                  disabled={currentQty <= 1}
                >
                  <Minus size={14} />
                </button>
                <span className="qtyValue">{currentQty}</span>
                <button
                  type="button"
                  className="qtyBtn"
                  onClick={() => handleQuantityChange(product, 1)}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className={`addToCartBtn ${isJustAdded ? "added" : ""}`}
                onClick={() => handleAddToCart(product)}
              >
                {isJustAdded ? (
                  <>
                    <Check size={18} />
                    <span>Dodano ({currentQty})!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} />
                    <span>Dodaj do koszyka</span>
                  </>
                )}
              </button>
            </div>

            {stockMsg && (
              <div className="stockFeedbackToast" role="alert">
                <span>{stockMsg}</span>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="products" className="productsSection" aria-label="Katalog produktów Kolonaki">
      <div className="productsContainer">
        {loading && (
          <div className="productsLoadingState">
            Ładowanie produktów...
          </div>
        )}

        {!loading && (
          <div className="shopSectionsStack">
            {SHOP_SECTIONS.map((section) => {
              const sectionProducts = products.filter((p) =>
                section.slugs.includes(p.slug)
              );

              if (sectionProducts.length === 0) return null;

              return (
                <div key={section.id} className="shopTierSection">
                  <div className="tierHeader">
                    <h2 className="tierTitle">{section.title}</h2>
                    <p className="tierDescription">{section.description}</p>
                    <div className="tierDivider">
                      <span className="tierDividerLine" />
                      <span className="tierDividerDiamond" />
                      <span className="tierDividerLine" />
                    </div>
                  </div>

                  <div
                    className={`productsGrid ${
                      section.layout === "single" ? "singleLayoutGrid" : ""
                    }`}
                  >
                    {sectionProducts.map(renderProductCard)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {waitlistProduct && (
        <WaitlistModal
          product={waitlistProduct}
          requestedQuantity={quantities[waitlistProduct.id] || 1}
          onClose={() => setWaitlistProduct(null)}
        />
      )}
    </section>
  );
}

export default ProductsShowcase;
