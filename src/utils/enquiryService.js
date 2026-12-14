import { CONTACT_INFO } from "../data/manasData.js";

/**
 * Generate a readable unique reference ID for each client enquiry.
 */
export function generateEnquiryId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `ENQ-${y}${m}${d}-${rand}`;
}

/**
 * Format a clean multi-line enquiry summary for WhatsApp / Email / Copy.
 */
export function formatEnquiryMessage(enquiry) {
  const lines = [
    `*New Quote Enquiry — Manas Advertising*`,
    `Ref ID: ${enquiry.enquiryId}`,
    ``,
    `*Client Name:* ${enquiry.name}`,
    `*Company:* ${enquiry.company}`,
    `*Phone / WhatsApp:* ${enquiry.phone}`,
    `*Email:* ${enquiry.email}`,
    enquiry.city ? `*City:* ${enquiry.city}` : null,
    `*Service Required:* ${enquiry.service || "Not specified"}`,
    enquiry.budget ? `*Budget Range:* ${enquiry.budget}` : null,
    enquiry.message ? `*Project Details:* ${enquiry.message}` : null,
    ``,
    `Submitted via: ${enquiry.source}`,
    `Time: ${enquiry.submittedAt}`,
  ];

  return lines.filter((line) => line !== null).join("\n");
}

/**
 * Build a WhatsApp click-to-chat URL addressed to the manager's WhatsApp number.
 */
export function buildManagerWhatsAppUrl(enquiry) {
  const text = formatEnquiryMessage(enquiry);
  return `https://wa.me/${CONTACT_INFO.whatsappRaw}?text=${encodeURIComponent(text)}`;
}

/**
 * Build a fallback mailto URL addressed to the manager's enquiry email.
 */
export function buildManagerMailtoUrl(enquiry) {
  const subject = `Quote Enquiry (${enquiry.enquiryId}) - ${enquiry.name} (${enquiry.company})`;
  const body = formatEnquiryMessage(enquiry).replace(/\*/g, "");
  return `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Submit an enquiry through FormSubmit (email to manager) and Netlify Forms.
 * Uses a CORS-simple request + keepalive and caps the UI wait at 800ms so
 * slow external servers never freeze the button in a "Sending..." state.
 */
export async function submitEnquiryToManager(
  formData,
  source = "Website",
  onDeliveryUpdate
) {
  const enquiryId = generateEnquiryId();
  const submittedAt = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const enquiry = {
    enquiryId,
    submittedAt,
    source,
    name: formData.name.trim(),
    company: formData.company.trim(),
    email: formData.email.trim(),
    phone: formData.phone.trim(),
    city: (formData.city || "").trim(),
    service: formData.service || "General Enquiry",
    budget: formData.budget || "Not specified",
    message: (formData.message || "").trim(),
  };

  const whatsappUrl = buildManagerWhatsAppUrl(enquiry);
  const mailtoUrl = buildManagerMailtoUrl(enquiry);

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return {
      enquiry,
      emailDelivered: false,
      netlifyDelivered: false,
      whatsappUrl,
      mailtoUrl,
    };
  }

  // 1. FormSubmit.co (URLSearchParams avoids CORS OPTIONS preflight; keepalive finishes in background)
  const formSubmitBody = new URLSearchParams({
    _subject: `New Quote Enquiry (${enquiry.enquiryId}): ${enquiry.name} - ${enquiry.company}`,
    _template: "table",
    _replyto: enquiry.email,
    _captcha: "false",
    "Enquiry ID": enquiry.enquiryId,
    "Client Name": enquiry.name,
    Company: enquiry.company,
    "Phone / WhatsApp": enquiry.phone,
    Email: enquiry.email,
    City: enquiry.city || "Not specified",
    "Service Needed": enquiry.service,
    "Budget Range": enquiry.budget,
    "Project Brief": enquiry.message || "No additional notes",
    "Submitted From": enquiry.source,
    "Submitted At": enquiry.submittedAt,
  });

  const formSubmitPromise = fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_INFO.email)}`,
    {
      method: "POST",
      keepalive: true,
      headers: {
        Accept: "application/json",
      },
      body: formSubmitBody,
    }
  )
    .then(async (res) => {
      const json = await res.json().catch(() => ({}));
      return {
        ok: res.ok && (json.success === true || json.success === "true"),
        message: json.message || "",
      };
    })
    .catch(() => ({ ok: false }));

  // 2. Netlify Forms -> stores lead in Netlify dashboard when hosted on Netlify
  const netlifyBody = new URLSearchParams({
    "form-name": "quote-enquiry",
    enquiryId: enquiry.enquiryId,
    name: enquiry.name,
    company: enquiry.company,
    email: enquiry.email,
    phone: enquiry.phone,
    city: enquiry.city,
    service: enquiry.service,
    budget: enquiry.budget,
    message: enquiry.message,
    source: enquiry.source,
    submittedAt: enquiry.submittedAt,
  }).toString();

  const isLocalDev =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");

  const netlifyPromise = isLocalDev
    ? Promise.resolve({ ok: false, skippedLocal: true })
    : fetch("/", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: netlifyBody,
      })
        .then((res) => ({ ok: res.ok }))
        .catch(() => ({ ok: false }));

  const deliveryAllPromise = Promise.allSettled([
    formSubmitPromise,
    netlifyPromise,
  ]).then(([emailResult, netlifyResult]) => ({
    emailDelivered:
      emailResult.status === "fulfilled" && Boolean(emailResult.value?.ok),
    netlifyDelivered:
      netlifyResult.status === "fulfilled" && Boolean(netlifyResult.value?.ok),
  }));

  let timedOut = false;
  const maxUiWaitMs = 800;

  const uiResult = await Promise.race([
    deliveryAllPromise,
    new Promise((resolve) =>
      setTimeout(() => {
        timedOut = true;
        resolve({ emailDelivered: false, netlifyDelivered: false });
      }, maxUiWaitMs)
    ),
  ]);

  if (timedOut && typeof onDeliveryUpdate === "function") {
    deliveryAllPromise.then((finalDelivery) => {
      onDeliveryUpdate({ ...finalDelivery, enquiryId });
    });
  }

  return {
    enquiry,
    emailDelivered: uiResult.emailDelivered,
    netlifyDelivered: uiResult.netlifyDelivered,
    whatsappUrl,
    mailtoUrl,
  };
}
