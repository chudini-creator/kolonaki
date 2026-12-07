import React, { useState, useEffect } from "react";
import {
  X, Plus, Trash2, Save, SlidersHorizontal, Tag,
  ChevronUp, ChevronDown, AlertCircle
} from "lucide-react";
import { buildEditorStateFromWooProduct } from "../../data/productsCatalog";
import "./ProductEditDrawer.css";

function ProductEditDrawer({ product, onClose, onSave }) {
  const [formState, setFormState] = useState(() => buildEditorStateFromWooProduct(product));
  const [newNote, setNewNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    setFormState(buildEditorStateFromWooProduct(product));
    setNewNote("");
    setErrorMessage(null);
  }, [product]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSaving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSaving, onClose]);

  const updateField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddNote = () => {
    const trimmed = newNote.trim();
    if (!trimmed) return;
    if (formState.tastingNotes.includes(trimmed)) {
      setNewNote("");
      return;
    }
    setFormState((prev) => ({
      ...prev,
      tastingNotes: [...prev.tastingNotes, trimmed]
    }));
    setNewNote("");
  };

  const handleNoteKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddNote();
    }
  };

  const handleRemoveNote = (indexToRemove) => {
    setFormState((prev) => ({
      ...prev,
      tastingNotes: prev.tastingNotes.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSensoryLabelChange = (index, label) => {
    setFormState((prev) => ({
      ...prev,
      sensoryProfile: prev.sensoryProfile.map((item, idx) =>
        idx === index ? { ...item, label } : item
      )
    }));
  };

  const handleSensoryValueChange = (index, rawValue) => {
    const parsed = Number(rawValue);
    const clamped = Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(100, Math.round(parsed)));
    setFormState((prev) => ({
      ...prev,
      sensoryProfile: prev.sensoryProfile.map((item, idx) =>
        idx === index ? { ...item, value: clamped } : item
      )
    }));
  };

  const handleAddSensoryItem = () => {
    setFormState((prev) => ({
      ...prev,
      sensoryProfile: [...prev.sensoryProfile, { label: "Nowa cecha", value: 50 }]
    }));
  };

  const handleRemoveSensoryItem = (index) => {
    setFormState((prev) => ({
      ...prev,
      sensoryProfile: prev.sensoryProfile.filter((_, idx) => idx !== index)
    }));
  };

  const handleMoveSensoryItem = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= formState.sensoryProfile.length) return;
    setFormState((prev) => {
      const next = [...prev.sensoryProfile];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, sensoryProfile: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formState.name.trim()) {
      setErrorMessage("Nazwa produktu nie może być pusta.");
      return;
    }

    const normalizedPrice = String(formState.regular_price).replace(",", ".").trim();
    const numericPrice = parseFloat(normalizedPrice);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMessage("Podaj poprawną cenę brutto (np. 130.00).");
      return;
    }

    const hasEmptySensoryLabel = formState.sensoryProfile.some((item) => !item.label.trim());
    if (hasEmptySensoryLabel) {
      setErrorMessage("Uzupełnij nazwy wszystkich parametrów w profilu sensorycznym lub usuń puste wiersze.");
      return;
    }

    setIsSaving(true);
    try {
      await onSave(product, formState);
    } catch (err) {
      setErrorMessage(err?.message || "Nie udało się zapisać zmian w WooCommerce.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="productDrawerOverlay"
      onClick={() => !isSaving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Edycja produktu ${product.name}`}
    >
      <aside className="productDrawerPanel" onClick={(e) => e.stopPropagation()}>
        <header className="drawerHeader">
          <div className="drawerHeaderMeta">
            {product.images?.[0]?.src && (
              <img
                src={product.images[0].src}
                alt={product.name}
                className="drawerProductThumb"
              />
            )}
            <div>
              <span className="drawerKicker">Edycja produktu</span>
              <h2 className="drawerTitle">{formState.name || product.name}</h2>
              <span className="drawerSlug">Slug: {product.slug}</span>
            </div>
          </div>
          <button
            type="button"
            className="drawerCloseBtn"
            onClick={() => !isSaving && onClose()}
            disabled={isSaving}
            aria-label="Zamknij panel edycji"
          >
            <X size={20} />
          </button>
        </header>

        <form id="product-edit-form" onSubmit={handleSubmit} className="drawerBody">
          <section className="drawerSection">
            <div className="drawerSectionHead">
              <h3>Dane podstawowe &amp; cennik</h3>
            </div>

            <div className="drawerGridTwo">
              <div className="drawerField drawerFieldFull">
                <label htmlFor="edit-name">Nazwa produktu</label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="np. September Harvest"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-price">Cena brutto (zł, z VAT)</label>
                <input
                  id="edit-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={formState.regular_price}
                  onChange={(e) => updateField("regular_price", e.target.value)}
                  placeholder="np. 150.00"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-stock">Stan magazynowy (szt.)</label>
                <input
                  id="edit-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={formState.stock_quantity}
                  onChange={(e) => updateField("stock_quantity", e.target.value)}
                  placeholder="Puste = nieograniczony"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-variety">Odmiana</label>
                <input
                  id="edit-variety"
                  type="text"
                  value={formState.variety}
                  onChange={(e) => updateField("variety", e.target.value)}
                  placeholder="np. Odmiana Manaki • Wrześniowy Zbiór"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-tagline">Podtytuł</label>
                <input
                  id="edit-tagline"
                  type="text"
                  value={formState.tagline}
                  onChange={(e) => updateField("tagline", e.target.value)}
                  placeholder="np. Limitowany wrześniowy zbiór odmiany Manaki."
                />
              </div>

              <div className="drawerField drawerFieldFull">
                <label htmlFor="edit-description">Opis produktu</label>
                <textarea
                  id="edit-description"
                  rows={4}
                  value={formState.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Szczegółowy opis oliwy wyświetlany na karcie produktu..."
                />
              </div>
            </div>
          </section>

          <section className="drawerSection">
            <div className="drawerSectionHead">
              <h3>Specyfikacja</h3>
            </div>

            <div className="drawerGridTwo">
              <div className="drawerField">
                <label htmlFor="edit-volume">Pojemność</label>
                <input
                  id="edit-volume"
                  type="text"
                  value={formState.volume}
                  onChange={(e) => updateField("volume", e.target.value)}
                  placeholder="np. 500 ml"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-acidity">Kwasowość</label>
                <input
                  id="edit-acidity"
                  type="text"
                  value={formState.acidity}
                  onChange={(e) => updateField("acidity", e.target.value)}
                  placeholder="np. < 0.20%"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-harvest">Zbiór</label>
                <input
                  id="edit-harvest"
                  type="text"
                  value={formState.harvest}
                  onChange={(e) => updateField("harvest", e.target.value)}
                  placeholder="np. Wrzesień - Październik"
                />
              </div>

              <div className="drawerField">
                <label htmlFor="edit-origin">Pochodzenie</label>
                <input
                  id="edit-origin"
                  type="text"
                  value={formState.origin}
                  onChange={(e) => updateField("origin", e.target.value)}
                  placeholder="np. Dolina Arkadii, Grecja"
                />
              </div>
            </div>
          </section>

          <section className="drawerSection">
            <div className="drawerSectionHead">
              <div className="drawerSectionTitleRow">
                <Tag size={16} />
                <h3>Nuty aromatyczne</h3>
              </div>
            </div>

            <div className="notesEditorBox">
              <div className="notesChipList">
                {formState.tastingNotes.map((note, idx) => (
                  <span key={`${note}-${idx}`} className="noteChip">
                    <span>{note}</span>
                    <button
                      type="button"
                      className="noteChipRemove"
                      onClick={() => handleRemoveNote(idx)}
                      aria-label={`Usuń nutę ${note}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                {formState.tastingNotes.length === 0 && (
                  <span className="notesEmptyHint">Brak nut aromatycznych — dodaj pierwszą poniżej.</span>
                )}
              </div>

              <div className="noteAddRow">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={handleNoteKeyDown}
                  placeholder="Wpisz nutę, np. Świeżo skoszona trawa..."
                />
                <button
                  type="button"
                  className="btnDrawerGhost"
                  onClick={handleAddNote}
                >
                  <Plus size={15} />
                  <span>Dodaj</span>
                </button>
              </div>
            </div>
          </section>

          <section className="drawerSection">
            <div className="drawerSectionHead">
              <div className="drawerSectionTitleRow">
                <SlidersHorizontal size={16} />
                <h3>Profil sensoryczny</h3>
              </div>
              <button
                type="button"
                className="btnAddSensory"
                onClick={handleAddSensoryItem}
              >
                <Plus size={14} />
                <span>Dodaj parametr</span>
              </button>
            </div>

            <div className="sensoryEditorList">
              {formState.sensoryProfile.map((item, idx) => (
                <div key={idx} className="sensoryEditorRow">
                  <div className="sensoryOrderBtns">
                    <button
                      type="button"
                      className="btnOrderStep"
                      onClick={() => handleMoveSensoryItem(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Przesuń w górę"
                    >
                      <ChevronUp size={14} />
                    </button>
                    <button
                      type="button"
                      className="btnOrderStep"
                      onClick={() => handleMoveSensoryItem(idx, 1)}
                      disabled={idx === formState.sensoryProfile.length - 1}
                      aria-label="Przesuń w dół"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  <div className="sensoryRowMain">
                    <div className="sensoryRowTop">
                      <input
                        type="text"
                        className="sensoryLabelInput"
                        value={item.label}
                        onChange={(e) => handleSensoryLabelChange(idx, e.target.value)}
                        placeholder="Nazwa parametru"
                      />
                      <div className="sensoryPercentBox">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="sensoryPercentInput"
                          value={item.value}
                          onChange={(e) => handleSensoryValueChange(idx, e.target.value)}
                        />
                        <span>%</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      className="sensoryRangeSlider"
                      value={item.value}
                      onChange={(e) => handleSensoryValueChange(idx, e.target.value)}
                      style={{ "--range-progress": `${item.value}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    className="btnRemoveSensory"
                    onClick={() => handleRemoveSensoryItem(idx)}
                    title="Usuń parametr"
                    aria-label={`Usuń parametr ${item.label}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}

              {formState.sensoryProfile.length === 0 && (
                <div className="sensoryEmptyState">
                  Brak parametrów sensorycznych.
                </div>
              )}
            </div>

            {formState.sensoryProfile.length > 0 && (
              <div className="sensoryLivePreview">
                <div className="sensoryPreviewHeader">
                  <span>Podgląd na żywo</span>
                </div>
                <div className="sensoryPreviewCard">
                  <span className="sensoryPreviewTitle">Profil sensoryczny:</span>
                  {formState.sensoryProfile.map((item, idx) => (
                    <div key={`preview-${idx}`} className="sensoryPreviewBarRow">
                      <span className="sensoryPreviewLabel">{item.label || "Parametr"}</span>
                      <div className="sensoryPreviewTrack">
                        <div
                          className="sensoryPreviewFill"
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                      <span className="sensoryPreviewPercent">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </form>

        <footer className="drawerFooter">
          {errorMessage && (
            <div className="drawerErrorBanner" role="alert">
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}
          <div className="drawerFooterActions">
            <button
              type="button"
              className="btnDrawerCancel"
              onClick={onClose}
              disabled={isSaving}
            >
              Anuluj
            </button>
            <button
              type="submit"
              form="product-edit-form"
              className="btnDrawerSave"
              disabled={isSaving}
            >
              <Save size={16} />
              <span>{isSaving ? "Zapisywanie..." : "Zapisz zmiany"}</span>
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

export default ProductEditDrawer;
