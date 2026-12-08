import React, { useState, useEffect } from "react";
import { X, Bell, CheckCircle2, AlertCircle } from "lucide-react";
import { addToWaitlist } from "../../services/waitlistService";
import "./WaitlistModal.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function WaitlistModal({ product, requestedQuantity = 1, onClose }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage("Podaj imię oraz nazwisko.");
      return;
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMessage("Podaj poprawny adres e-mail.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addToWaitlist({
        firstName,
        lastName,
        email,
        product,
        quantity: requestedQuantity
      });
      setIsSubmitted(true);
    } catch (err) {
      setErrorMessage(err?.message || "Nie udało się zapisać zgłoszenia. Spróbuj ponownie.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="waitlistOverlay"
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Lista oczekujących — ${product.name}`}
    >
      <div className="waitlistCard" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="waitlistCloseBtn"
          onClick={() => !isSubmitting && onClose()}
          disabled={isSubmitting}
          aria-label="Zamknij okno"
        >
          <X size={20} />
        </button>

        {isSubmitted ? (
          <div className="waitlistSuccessState">
            <div className="waitlistSuccessIcon">
              <CheckCircle2 size={32} />
            </div>
            <span className="waitlistKicker">Zapis potwierdzony</span>
            <h3 className="waitlistTitle">Dziękujemy, {firstName.trim()}!</h3>
            <p className="waitlistSubtitle">
              Jesteś na liście oczekujących dla oliwy <strong>{product.name}</strong>.
              Wyślemy wiadomość na adres <strong>{email.trim()}</strong>, gdy tylko produkt ponownie pojawi się w magazynie.
            </p>
            <button type="button" className="waitlistPrimaryBtn" onClick={onClose}>
              Wróć do sklepu
            </button>
          </div>
        ) : (
          <>
            <div className="waitlistHeader">
              <div className="waitlistIconBadge">
                <Bell size={22} />
              </div>
              <span className="waitlistKicker">Chwilowo brak w magazynie</span>
              <h3 className="waitlistTitle">Zapisz się na listę oczekujących</h3>
              <p className="waitlistSubtitle">
                Ten produkt został chwilowo wyprzedany. Jeśli bardzo interesuje Cię ta oliwa, zostaw swoje dane — damy Ci znać jako pierwszej osobie, gdy wróci do sprzedaży.
              </p>
            </div>

            <div className="waitlistProductPreview">
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="waitlistProductThumb"
                />
              )}
              <div className="waitlistProductInfo">
                <span className="waitlistProductVariety">{product.variety}</span>
                <strong className="waitlistProductName">{product.name}</strong>
                {product.volume && (
                  <span className="waitlistProductMeta">
                    {product.volume} · wybrana ilość: {requestedQuantity} szt.
                  </span>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="waitlistForm" noValidate>
              <div className="waitlistFormRow">
                <div className="waitlistField">
                  <label htmlFor="waitlist-first-name">Imię</label>
                  <input
                    id="waitlist-first-name"
                    type="text"
                    required
                    autoComplete="given-name"
                    placeholder="np. Jan"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="waitlistField">
                  <label htmlFor="waitlist-last-name">Nazwisko</label>
                  <input
                    id="waitlist-last-name"
                    type="text"
                    required
                    autoComplete="family-name"
                    placeholder="np. Kowalski"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="waitlistField">
                <label htmlFor="waitlist-email">Adres e-mail</label>
                <input
                  id="waitlist-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="jan.kowalski@email.pl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {errorMessage && (
                <div className="waitlistErrorBanner" role="alert">
                  <AlertCircle size={15} />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="waitlistPrimaryBtn"
                disabled={isSubmitting}
              >
                <Bell size={16} />
                <span>{isSubmitting ? "Zapisywanie..." : "Zapisz mnie na listę oczekujących"}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default WaitlistModal;
