import React, { useEffect } from "react";
import { X, Sparkles, Phone } from "lucide-react";
import QuoteEnquiryForm from "./QuoteEnquiryForm";
import { CONTACT_INFO } from "../data/manasData";

export default function QuoteModal({ isOpen, preselectedService = "", onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0e101c] p-6 sm:p-8 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quote enquiry modal"
          className="absolute top-5 right-5 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-muted-foreground transition hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="pr-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-accent font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Get a Free Quote</span>
          </div>

          <h2
            id="quote-modal-title"
            className="mt-3 font-display text-2xl sm:text-3xl font-bold text-foreground"
          >
            Tell us what you need.
          </h2>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
            <span>Our manager receives your enquiry immediately.</span>
            <a
              href={`tel:${CONTACT_INFO.phoneRaw}`}
              className="inline-flex items-center gap-1 text-accent font-medium hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{CONTACT_INFO.phonePrimary}</span>
            </a>
          </div>
        </div>

        {/* Reusable Quote Enquiry Form */}
        <QuoteEnquiryForm
          preselectedService={preselectedService}
          source="Get Quote Popup"
          compact
          onClose={onClose}
        />
      </div>
    </div>
  );
}
