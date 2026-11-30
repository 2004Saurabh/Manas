import React from "react";
import { BRAND_ASSETS, CONTACT_INFO } from "../data/manasData";

export default function Footer({ navigate }) {
  const currentYear = new Date().getFullYear();

  const servicesLinks = [
    { label: "Van Advertising", slug: "van-advertising" },
    { label: "Canopy Advertising", slug: "canopy-advertising" },
    { label: "Outdoor Umbrella", slug: "umbrella-advertising" },
    { label: "Flex Printing", slug: "flex-printing" },
    { label: "Vinyl Printing", slug: "vinyl-printing" },
    { label: "In-Shop Branding", slug: "in-shop-branding" },
    { label: "Offset Printing", slug: "offset-printing" },
    { label: "Any Shapes Cutting & Box Making", slug: "cutting-box-making" },
  ];

  return (
    <footer className="border-t border-white/5 py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
        {/* Brand Info */}
        <div>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Manas Advertising logo"
              className="h-12 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/assets/logo.png";
              }}
            />
            <span className="font-display text-lg font-bold tracking-widest text-foreground">
              MANAS
            </span>
          </button>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground leading-relaxed">
            Your Brand Everywhere. Premium advertising, printing and branding since 2010.
          </p>
          <div className="mt-3">
            <a
              href={CONTACT_INFO.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-start gap-1.5 text-xs text-accent hover:underline font-medium leading-relaxed max-w-xs"
            >
              <span className="shrink-0 mt-0.5">📍</span>
              <span>{CONTACT_INFO.address}</span>
            </a>
          </div>

          {/* Justdial Rating & Verification Badge */}
          <div className="mt-5">
            <a
              href="https://www.justdial.com/Indore/Manas-Advertising-Dewas-Naka-Indore"
              target="_blank"
              rel="noreferrer"
              aria-label="Manas Advertising on Justdial"
              className="group inline-flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-all hover:border-[#FF6600]/40 hover:bg-white/[0.08] max-w-xs"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-baseline font-black tracking-tight text-lg font-sans">
                  <span className="text-[#0076D7]">Just</span>
                  <span className="text-[#FF6600]">dial</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0076D7] bg-[#0076D7]/10 px-2 py-0.5 rounded-full border border-[#0076D7]/20">
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  Verified
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#108934] px-1.5 py-0.5 text-xs font-bold text-white shadow-sm">
                  4.0 ★
                </span>
                <span className="text-xs text-foreground/80 font-medium">3 ratings</span>
                <span className="text-muted-foreground text-xs">•</span>
                <span className="text-[11px] text-muted-foreground font-medium">Dewas Naka, Indore</span>
              </div>
            </a>
          </div>
        </div>

        {/* Services Navigation */}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            Services
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {servicesLinks.map((service) => (
              <li key={service.slug}>
                <button
                  type="button"
                  onClick={() => navigate(`/services#${service.slug}`)}
                  className="text-foreground/80 transition hover:text-foreground text-left"
                >
                  {service.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Company Navigation */}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            Company
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate("/about")}
                className="text-foreground/80 transition hover:text-foreground"
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate("/portfolio")}
                className="text-foreground/80 transition hover:text-foreground"
              >
                Portfolio
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate("/services")}
                className="text-foreground/80 transition hover:text-foreground"
              >
                Services
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="text-foreground/80 transition hover:text-foreground"
              >
                Contact
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate("/portal")}
                className="text-accent font-semibold transition hover:underline"
              >
                Staff Portal
              </button>
            </li>
          </ul>
        </div>

        {/* Social Links */}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
            Follow
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                href={CONTACT_INFO.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="text-foreground/80 transition hover:text-foreground"
              >
                Instagram
              </a>
            </li> 
            <li>
              <a
                href={CONTACT_INFO.socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="text-foreground/80 transition hover:text-foreground"
              >
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-muted-foreground">
        <div>© {currentYear} Manas Advertising. All rights reserved.</div>
        <div>Crafted with obsession in India.</div>
      </div>
    </footer>
  );
}
