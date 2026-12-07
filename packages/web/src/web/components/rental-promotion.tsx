import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { UHAUL_URL } from "../lib/site";
import { Logo } from "./layout";
import "./rental-promotion.css";

// Jan 1, 2027 at 12:00 a.m. Central Standard Time (UTC−6).
const EXPIRES_AT = Date.parse("2027-01-01T06:00:00Z");
const SEEN_KEY = "storage-depot:christmas-2026:shown";
const OPEN_DELAY = 4_000;
let seenInThisPage = false;

function hasSeenPromotion() {
  if (seenInThisPage) return true;
  try {
    return sessionStorage.getItem(SEEN_KEY) === "yes";
  } catch {
    return false;
  }
}

function markPromotionSeen() {
  seenInThisPage = true;
  try {
    sessionStorage.setItem(SEEN_KEY, "yes");
  } catch {
    // Keep the in-memory guard when browser storage is unavailable.
  }
}

export function RentalPromotion() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dismiss = () => setIsOpen(false);

  useEffect(() => {
    if (Date.now() >= EXPIRES_AT || hasSeenPromotion()) return;
    const timer = window.setTimeout(() => {
      if (Date.now() < EXPIRES_AT && !hasSeenPromotion()) setIsOpen(true);
    }, OPEN_DELAY);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog || Date.now() >= EXPIRES_AT) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    markPromotionSeen();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    let expiryTimer: number;
    const checkExpiration = () => {
      window.clearTimeout(expiryTimer);
      const remaining = EXPIRES_AT - Date.now();
      if (remaining <= 0) setIsOpen(false);
      else expiryTimer = window.setTimeout(checkExpiration, Math.min(remaining, 2_147_483_647));
    };
    checkExpiration();
    document.addEventListener("visibilitychange", checkExpiration);
    window.addEventListener("pageshow", checkExpiration);
    return () => {
      window.clearTimeout(expiryTimer);
      document.removeEventListener("visibilitychange", checkExpiration);
      window.removeEventListener("pageshow", checkExpiration);
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog
      ref={dialogRef}
      className="holiday-promotion"
      aria-labelledby="holiday-title holiday-discount"
      aria-describedby="holiday-description holiday-deadline"
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className="holiday-card">
        <button ref={closeRef} type="button" className="holiday-close" aria-label="Close promotion" onClick={dismiss}>
          <X size={21} aria-hidden="true" />
        </button>
        <div className="holiday-brand"><Logo small /></div>
        <h2 id="holiday-title">Happy Holidays!</h2>
        <div className="holiday-ribbon" id="holiday-discount">
          <strong>50% OFF</strong>
          <span>Your First Month&apos;s Rent</span>
        </div>
        <p id="holiday-description">Make room for a little more holiday magic!</p>
        <p id="holiday-deadline"><span aria-hidden="true">✦</span> Sign up by December 31, 2026. <span aria-hidden="true">✦</span></p>
        <a
          href={UHAUL_URL}
          className="holiday-cta"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => {
            if (Date.now() >= EXPIRES_AT) event.preventDefault();
            dismiss();
          }}
        >
          Unwrap Your Savings <ArrowUpRight size={19} aria-hidden="true" />
        </a>
      </div>
    </dialog>
  );
}
