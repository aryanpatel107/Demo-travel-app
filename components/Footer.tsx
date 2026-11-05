"use client";

import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getResolvedFooterLinks } from "@/types/remoteConfig";

export default function Footer() {
  const {
    config,
    remoteConfig,
    branding,
    geo,
    contacts,
    socials,
    defaultCurrency,
    brandKey,
  } = useAppConfig();

  const brandName = branding.name?.trim() || config.name?.trim() || "Tripgoasia";
  const normalizedBrand = brandName.toLowerCase();
  const isWanderly =
    brandKey === "wanderly" ||
    normalizedBrand.includes("wanderly") ||
    normalizedBrand.includes("gujju");

  const isTripGo =
    brandKey === "travelpro" ||
    normalizedBrand.includes("tripgo") ||
    !isWanderly;

  const currencyCode =
    typeof defaultCurrency === "string"
      ? defaultCurrency
      : defaultCurrency?.code ?? defaultCurrency?.currencyCode ?? (isTripGo ? "USD" : "INR");
  const currencySymbol =
    typeof defaultCurrency === "object" && defaultCurrency !== null
      ? defaultCurrency.symbol
      : isTripGo ? "$" : "₹";

  // WANDERLY (GujjuTours) FOOTER
  if (isWanderly) {
    const remoteFooterLinks = getResolvedFooterLinks(remoteConfig);
    const footerLinks =
      remoteFooterLinks.length > 0
        ? remoteFooterLinks
        : (config.navigation ?? []);

    return (
      <footer className="wanderly-footer">
        <div className="wanderly-footer__inner">
          <div>
            <p className="wanderly-footer__brand">
              {branding.name || "GujjuTours"}
            </p>

            <p className="wanderly-footer__meta">
              {branding.fullName && branding.fullName !== branding.name
                ? branding.fullName
                : "Unforgettable Holiday Experiences"}
            </p>

            {/* Dynamic Contacts */}
            {(contacts.emails.length > 0 || contacts.phones.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-4 text-xs opacity-80">
                {contacts.emails.map((email, index) => (
                  <a
                    key={`${email.value}-${index}`}
                    href={`mailto:${email.value}`}
                    className="hover:underline"
                  >
                    ✉ {email.value}
                  </a>
                ))}

                {contacts.phones.map((phone, index) => (
                  <a
                    key={`${phone.value}-${index}`}
                    href={`tel:${phone.value}`}
                    className="hover:underline"
                  >
                    📞 {phone.value}
                  </a>
                ))}
              </div>
            )}

            {/* Social Links */}
            {socials.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {socials.map((social, index) => (
                  <a
                    key={`${social.platform}-${index}`}
                    href={
                      social.url.startsWith("http")
                        ? social.url
                        : `https://${social.url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded bg-black/10 px-2 py-0.5 text-xs hover:bg-black/20"
                  >
                    {social.platform}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-start gap-4 sm:items-end">
            <div className="wanderly-footer__links">
              {footerLinks.map((link) => (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  className="brand-link"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {(geo.countryName || currencyCode) && (
              <div className="flex items-center gap-2 font-mono text-[11px] opacity-75">
                {geo.countryName && (
                  <span>
                    Region: {geo.displayLocation ?? geo.countryName}
                  </span>
                )}
                {geo.countryName && currencyCode && <span>•</span>}
                {currencyCode && (
                  <span>
                    Currency: {currencyCode}
                    {currencySymbol ? ` (${currencySymbol})` : ""}
                  </span>
                )}
              </div>
            )}

            <p className="font-mono text-[11px] opacity-60">
              {branding.footerCopyright || branding.copyright || "© 2026 GujjuTours. All Rights Reserved"}
            </p>
          </div>
        </div>
      </footer>
    );
  }

  // TRIPGOASIA DEDICATED MODERN FOOTER
  const officialLogo =
    "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/darkThemeLogoId/70eb388a-e44c-4302-af0d-4c0e03f7fee1_White-Logo.svg";

  const phone = contacts.phones[0]?.value || "+6017 496 9786";
  const email = contacts.emails[0]?.value || "support@tripgoasia.com";
  const address =
    "T23 Kuala Melaka Inn, Lot 1922 Jalan Kuala Muda, Padang Matsirat 07100 Langkawi, Kedah, Malaysia";

  const tripGoModules = [
    { label: "Attractions", href: "/tours" },
    { label: "Car Rental", href: "/car-rental" },
    { label: "Airport Transfer", href: "/transfers" },
    { label: "Hotels", href: "/hotels" },
    { label: "Holidays", href: "/packages" },
  ];

  const quickLinks = [
    { label: "About TripGoAsia", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "My Bookings", href: "/my-bookings" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ];

  const socialLinks = [
    { name: "Facebook", href: "https://www.facebook.com/tripgoasia/", icon: "FB" },
    { name: "Instagram", href: "https://www.instagram.com/tripgoasia", icon: "IG" },
    { name: "TikTok", href: "https://www.tiktok.com/@tripgo.asia", icon: "TT" },
    { name: "X", href: "https://x.com/tripgoasia", icon: "X" },
  ];

  return (
    <footer className="border-t border-slate-800 bg-[#171717] text-slate-300 font-body">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Contact Info */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <img
                src={officialLogo}
                alt="TripGoAsia Logo"
                className="h-10 w-auto object-contain brightness-105"
              />
            </Link>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Your premier licensed travel agency in Malaysia. Book self-drive car rentals, reliable airport transfers, verified hotels, exciting attractions, and custom holiday packages.
            </p>
            <div className="space-y-2 pt-2 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <span className="text-[#FF932C] text-sm shrink-0">📍</span>
                <span className="leading-snug">{address}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#FF932C] text-sm shrink-0">📞</span>
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-[#FF932C] transition-colors font-medium">
                  {phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#FF932C] text-sm shrink-0">✉️</span>
                <a href={`mailto:${email}`} className="hover:text-[#FF932C] transition-colors font-medium">
                  {email}
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: 5 Official TripGoAsia Services */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Our Services
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {tripGoModules.map((m) => (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    className="hover:text-[#FF932C] transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#FF932C]">›</span> {m.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Links & Policies */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Company & Help
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#FF932C] transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-slate-500">›</span> {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Social Media, Currency & Trust */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Connect With Us
            </h3>
            <p className="text-xs text-slate-400">
              Follow our social channels for travel tips, hidden island gems, and special promotions across Langkawi and Malaysia.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {socialLinks.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800/80 text-white font-bold text-xs hover:bg-[#FF932C] hover:text-white transition-all shadow-sm"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-2">
                <span>Currency:</span>
                <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                  {currencyCode} {currencySymbol ? `(${currencySymbol})` : ""}
                </span>
              </div>
              <div>
                Location: Langkawi, Kedah, Malaysia 🇲🇾
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Rights */}
        <div className="mt-12 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Tripgoasia. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/terms" className="hover:text-slate-400">Terms & Conditions</Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-slate-400">Privacy Policy</Link>
            <span>•</span>
            <Link href="/contact" className="hover:text-slate-400">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
