import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Navigation,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import { SERVICES, CONTACT_INFO } from "../data/manasData";
import {
  submitEnquiryToManager,
  formatEnquiryMessage,
} from "../utils/enquiryService";

const INITIAL_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  city: "",
  service: "",
  budget: "",
  message: "",
};

function resolveServiceTitle(value) {
  if (!value) return "";
  const matched = SERVICES.find(
    (s) =>
      s.slug === value ||
      s.title.toLowerCase() === String(value).toLowerCase()
  );
  return matched ? matched.title : value;
}

export default function QuoteEnquiryForm({
  preselectedService = "",
  source = "Get Quote Form",
  compact = false,
  showLocationCard = false,
  onClose,
}) {
  const [formData, setFormData] = useState(() => ({
    ...INITIAL_FORM,
    service: resolveServiceTitle(preselectedService),
  }));
  const [submitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const resolved = resolveServiceTitle(preselectedService);
    if (resolved) {
      setFormData((prev) => ({ ...prev, service: resolved }));
    }
  }, [preselectedService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const result = await submitEnquiryToManager(
        formData,
        source,
        (finalDelivery) => {
          setSubmission((prev) =>
            prev && prev.enquiry.enquiryId === finalDelivery.enquiryId
              ? {
                  ...prev,
                  emailDelivered: finalDelivery.emailDelivered,
                  netlifyDelivered: finalDelivery.netlifyDelivered,
                }
              : prev
          );
        }
      );
      setSubmission(result);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmission(null);
    setCopied(false);
    setFormData({
      ...INITIAL_FORM,
      service: resolveServiceTitle(preselectedService),
    });
  };

  const handleCopyDetails = async () => {
    if (!submission) return;
    const text = formatEnquiryMessage(submission.enquiry).replace(/\*/g, "");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  if (submission) {
    const { enquiry, emailDelivered, netlifyDelivered, whatsappUrl, mailtoUrl } =
      submission;
    const autoDelivered = emailDelivered || netlifyDelivered;

    return (
      <div className="mt-6 rounded-2xl border border-accent/30 bg-accent/10 p-6 sm:p-8 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-accent/20 text-accent">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <div className="font-display text-2xl font-bold text-accent">
          Enquiry Received
        </div>
        <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] font-mono text-white/80">
          Ref: {enquiry.enquiryId}
        </div>

        <p className="mt-3 text-sm text-muted-foreground max-w-md mx-auto">
          {autoDelivered
            ? `Thank you, ${enquiry.name}! Your quote request has been forwarded to our manager (${CONTACT_INFO.email}). You can also send an instant WhatsApp alert below for the fastest reply.`
            : `Thank you, ${enquiry.name}! Your enquiry summary is ready below. Tap WhatsApp or Email to send it directly to our manager right now.`}
        </p>

        {/* Recorded Enquiry Snapshot */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/40 p-4 text-left text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
            <span className="uppercase tracking-widest text-[10px] font-semibold text-accent">
              Client Enquiry Summary
            </span>
            <button
              type="button"
              onClick={handleCopyDetails}
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-white transition"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="grid gap-1 sm:grid-cols-2 text-foreground/90">
            <div>
              <span className="text-muted-foreground">Name:</span> {enquiry.name}
            </div>
            <div>
              <span className="text-muted-foreground">Company:</span>{" "}
              {enquiry.company}
            </div>
            <div>
              <span className="text-muted-foreground">Phone:</span>{" "}
              {enquiry.phone}
            </div>
            <div>
              <span className="text-muted-foreground">Service:</span>{" "}
              {enquiry.service}
            </div>
            {enquiry.city && (
              <div>
                <span className="text-muted-foreground">City:</span>{" "}
                {enquiry.city}
              </div>
            )}
            {enquiry.budget && enquiry.budget !== "Not specified" && (
              <div>
                <span className="text-muted-foreground">Budget:</span>{" "}
                {enquiry.budget}
              </div>
            )}
          </div>
        </div>

        {/* Instant Direct Manager Notification Actions */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_25px_rgba(37,211,102,0.35)] transition hover:bg-[#22bf5b] hover:scale-[1.02]"
          >
            <WhatsAppIcon className="h-4 w-4 fill-white" />
            <span>Send Instant Alert on WhatsApp</span>
          </a>

          <a
            href={mailtoUrl}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/15"
          >
            <Mail className="h-4 w-4 text-accent" />
            <span>Send via Email App</span>
          </a>
        </div>

        {showLocationCard && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-5 text-left">
            <div className="flex items-start gap-3.5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-widest text-accent font-semibold">
                  Our Studio Location
                </div>
                <div className="text-sm font-semibold text-foreground mt-0.5">
                  Manas Advertising — {CONTACT_INFO.shortAddress}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {CONTACT_INFO.address}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={CONTACT_INFO.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 shadow-md"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Open in Google Maps / Directions</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex rounded-full bg-primary/20 px-5 py-2 text-xs font-semibold text-foreground hover:bg-primary/40 transition"
          >
            Send another enquiry
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex rounded-full border border-white/15 px-5 py-2 text-xs font-semibold text-muted-foreground hover:text-white hover:bg-white/5 transition"
            >
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:bg-white/10 placeholder:text-muted-foreground";

  return (
    <form
      name="quote-enquiry"
      data-netlify="true"
      onSubmit={handleSubmit}
      className={`${compact ? "mt-5 gap-3.5" : "mt-6 gap-4"} grid`}
    >
      <input type="hidden" name="form-name" value="quote-enquiry" />

      <div className="grid gap-3.5 sm:grid-cols-2">
        <input
          required
          type="text"
          name="name"
          placeholder="Full name *"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={inputClass}
        />
        <input
          required
          type="text"
          name="company"
          placeholder="Company / Brand name *"
          value={formData.company}
          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <input
          required
          type="tel"
          name="phone"
          placeholder="Phone / WhatsApp number *"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className={inputClass}
        />
        <input
          required
          type="email"
          name="email"
          placeholder="Email address *"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className={inputClass}
        />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <input
          required
          type="text"
          name="city"
          placeholder="City / Location (e.g. Indore) *"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          className={inputClass}
        />

        <select
          required
          name="service"
          value={formData.service}
          onChange={(e) => setFormData({ ...formData, service: e.target.value })}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="" className="bg-[#121424] text-gray-300">
            Select service *
          </option>
          {SERVICES.map((service) => (
            <option
              key={service.slug}
              value={service.title}
              className="bg-[#121424] text-white"
            >
              {service.title}
            </option>
          ))}
          <option value="Multiple / Not sure" className="bg-[#121424] text-white">
            Multiple / Not sure
          </option>
        </select>
      </div>

      <select
        name="budget"
        value={formData.budget}
        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
        className={`${inputClass} cursor-pointer`}
      >
        <option value="" className="bg-[#121424] text-gray-300">
          Estimated budget range (optional)
        </option>
        <option value="Under ₹50,000" className="bg-[#121424] text-white">
          Under ₹50,000
        </option>
        <option value="₹50,000 – ₹2,00,000" className="bg-[#121424] text-white">
          ₹50,000 – ₹2,00,000
        </option>
        <option value="₹2,00,000 – ₹10,00,000" className="bg-[#121424] text-white">
          ₹2,00,000 – ₹10,00,000
        </option>
        <option value="₹10,00,000+" className="bg-[#121424] text-white">
          ₹10,00,000+
        </option>
      </select>

      <textarea
        required
        name="message"
        rows={compact ? 3 : 4}
        placeholder="Tell us about your requirement (quantity, size, timeline) *"
        value={formData.message}
        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
        className={`${inputClass} resize-none`}
      />

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:scale-[1.01] hover:bg-primary/90 shadow-lg shadow-blue-500/25 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sending enquiry to manager…</span>
          </>
        ) : (
          <>
            <span>Submit Quote Enquiry</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="text-[11px] text-center text-muted-foreground">
        Sent directly to our management team at{" "}
        <span className="text-foreground/80">{CONTACT_INFO.email}</span> &amp;{" "}
        <span className="text-foreground/80">{CONTACT_INFO.whatsapp}</span>.
      </p>
    </form>
  );
}
