"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getResolvedFooterLinks } from "@/types/remoteConfig";
import { useLocalization } from "@/components/localization/LocalizationContext";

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

  const pathname = usePathname();
  const { t } = useLocalization();
  const brandName = branding.name?.trim() || config.name?.trim() || "Tripgoasia";
  const normalizedBrand = brandName.toLowerCase();
  const isTechnoheaven =
    brandKey === "mytravel" ||
    normalizedBrand.includes("techno");

  if (isTechnoheaven && pathname === "/") {
    return null;
  }
  const isWanderly =
    brandKey === "wanderly" ||
    normalizedBrand.includes("wanderly") ||
    normalizedBrand.includes("gujju");

  const isTripGo =
    !isWanderly &&
    !isTechnoheaven &&
    (brandKey === "travelpro" ||
      normalizedBrand.includes("tripgo"));

  const currencyCode =
    typeof defaultCurrency === "string"
      ? defaultCurrency
      : defaultCurrency?.code ?? defaultCurrency?.currencyCode ?? (isTechnoheaven || isTripGo ? "USD" : "INR");
  const currencySymbol =
    typeof defaultCurrency === "object" && defaultCurrency !== null
      ? defaultCurrency.symbol
      : isTechnoheaven || isTripGo ? "$" : "₹";

  // WANDERLY (GujjuTours) AUTHENTIC LIVE FOOTER (from gujjutours.com/en)
  if (isWanderly) {
    const resourcesLinks = [
      { label: "Currency Exchange", href: "/currency-exchange", external: false },
      { label: "Web Check-in", href: "/web-check-in", external: false },
      { label: "Travel Explorer", href: "/travel-explorer", external: false },
      { label: "Blogs", href: "/blogs", external: false },
      { label: "Rewards", href: "https://rewards.gujjutours.com", external: true },
      { label: "Affiliate", href: "https://affiliate.gujjutours.com", external: true },
      { label: "Travel Insurance", href: "/travel-insurance", external: false },
    ];

    const quickLinks = [
      { label: "About Us", href: "/about-us" },
      { label: "Terms and Conditions", href: "/termsandconditions" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Cookie Policy", href: "/cookiepolicy" },
      { label: "Contact Us", href: "/contact-us" },
      { label: "FAQ", href: "/faq" },
    ];

    const trustHighlights = [
      {
        icon: "/gujju-footer/no-booking-fees.svg",
        title: t("footer.noBookingFees", "No Booking Fees"),
        description: t("footer.noBookingFeesDesc", "We charge 0% booking fee or hidden charges when you make a reservation with us."),
      },
      {
        icon: "/gujju-footer/best-price-guarantee.svg",
        title: t("footer.bestPrice", "Best Price Guarantee"),
        description: t("footer.bestPriceDesc", "Found a better price elsewhere for the same trip? Send us the quote and we'll match it!"),
      },
      {
        icon: "/gujju-footer/happy-customers.svg",
        title: t("footer.happyCustomers", "1000+ Happy Customers"),
        description: t("footer.happyCustomersDesc", "Thousands of verified reviews and rating from happy customers who used our travel services."),
      },
    ];

    const socialLinks = [
      {
        name: "Facebook",
        href: "https://www.facebook.com/gujjutours/",
        icon: "/gujju-footer/facebook.svg",
      },
      {
        name: "Youtube",
        href: "https://www.youtube.com/channel/UCtDQgcB-9xl2DtoZJ1iZTVw",
        icon: "/gujju-footer/youtube.svg",
      },
      {
        name: "Instagram",
        href: "https://www.instagram.com/gujjutours/",
        icon: "/gujju-footer/instagram.svg",
      },
      {
        name: "X",
        href: "https://x.com/GujjuTours",
        icon: "/gujju-footer/x.svg",
      },
    ];

    return (
      <footer className="relative border-t border-gray-900/10 bg-[#f9f9f9] text-sm dark:border-neutral-800 dark:bg-neutral-950 font-sans">
        {/* Main Footer Columns */}
        <div className="mx-auto px-4 py-8 lg:container lg:py-12">
          <div className="flex flex-wrap justify-between gap-8 lg:gap-4">
            {/* Column 1: Resources */}
            <div className="flex flex-col gap-1 w-full sm:w-[45%] lg:w-[22%] text-[#1a1a1a] dark:text-white z-[1]">
              <h3 className="text-base font-semibold sm:text-xl text-neutral-900 dark:text-white">{t("footer.resources", "Resources")}</h3>
              <ul className="mt-3 flex flex-wrap gap-2 sm:flex-col sm:gap-2.5">
                {resourcesLinks.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 font-light text-neutral-700 hover:text-[#2882c5] dark:text-neutral-300 dark:hover:text-[#2882c5] transition-colors cursor-pointer text-[13px] sm:text-sm"
                      >
                        <span className="max-w-xs">{item.label}</span>
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="flex items-start gap-2 font-light text-neutral-700 hover:text-[#2882c5] dark:text-neutral-300 dark:hover:text-[#2882c5] transition-colors cursor-pointer text-[13px] sm:text-sm"
                      >
                        <span className="max-w-xs">{item.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Quick Links */}
            <div className="flex flex-col gap-1 w-full sm:w-[45%] lg:w-[22%] text-[#1a1a1a] dark:text-white z-[1]">
              <h3 className="text-base font-semibold sm:text-xl text-neutral-900 dark:text-white">{t("footer.quickLinks", "Quick Links")}</h3>
              <ul className="mt-3 flex flex-wrap gap-2 sm:flex-col sm:gap-2.5">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="flex items-start gap-2 font-light text-neutral-700 hover:text-[#2882c5] dark:text-neutral-300 dark:hover:text-[#2882c5] transition-colors cursor-pointer text-[13px] sm:text-sm"
                    >
                      <span className="max-w-xs">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Trust Highlights */}
            <div className="flex flex-col gap-4 w-full sm:w-[45%] lg:w-[28%] text-[#1a1a1a] dark:text-white z-[1]">
              {trustHighlights.map((item) => (
                <div key={item.title} className="cursor-default">
                  <div className="flex items-start gap-3">
                    <div className="h-11 w-11 shrink-0">
                      <div className="relative h-full w-full overflow-hidden">
                        <img
                          alt={item.title}
                          width={44}
                          height={44}
                          className="h-full w-full object-contain"
                          src={item.icon}
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="mb-1 text-xs font-semibold uppercase tracking-wide md:text-sm text-neutral-900 dark:text-white">
                        {item.title}
                      </div>
                      <div className="text-xs font-light text-neutral-500 dark:text-neutral-400 sm:text-[13px] leading-relaxed">
                        {item.description}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Column 4: Connect with Us */}
            <div className="flex flex-col gap-1 w-full sm:w-[45%] lg:w-[20%] text-[#1a1a1a] dark:text-white z-[1]">
              <h3 className="text-base font-semibold sm:text-xl text-neutral-900 dark:text-white">{t("footer.connect", "Connect with Us")}</h3>
              <ul className="mt-3 flex flex-wrap sm:flex-col gap-3">
                {socialLinks.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 font-light text-neutral-700 hover:text-[#2882c5] dark:text-neutral-300 dark:hover:text-[#2882c5] transition-colors cursor-pointer text-[13px] sm:text-sm"
                    >
                      <div className="w-5 h-5 shrink-0">
                        <img src={s.icon} alt={s.name} className="w-full h-full object-contain dark:brightness-0 dark:invert" />
                      </div>
                      <span className="max-w-xs">{s.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sub-footer Bar */}
        <div className="relative bg-[#f0f0f0] pb-14 dark:bg-neutral-800 md:pb-0">
          <div className="border-t border-gray-200 dark:border-neutral-700 flex flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 lg:container mx-auto">
            <div className="gap-2">
              <p>© 2026 gujjutours. {t("footer.rights", "All Rights Reserved")}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4"></div>
            <div>
              {t("footer.developedBy", "Design and Developed by")}
              <a
                className="mx-1 text-[#2882c5] hover:underline font-medium"
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.technoheaven.com/travel-agency-software.aspx"
              >
                Technoheaven Consultancy
              </a>
            </div>
          </div>
        </div>

        {/* Floating WhatsApp Chat with us button */}
        <div className="fixed bottom-6 right-6 z-[999]">
          <a
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2.5 rounded-full bg-white dark:bg-neutral-800 px-4 py-2 border border-neutral-200 dark:border-neutral-700 shadow-xl hover:shadow-2xl transition-all duration-300 text-neutral-800 dark:text-white hover:scale-105 active:scale-95"
            href="https://wa.me/+919327682026"
            aria-label="Chat with us on WhatsApp"
          >
            <div className="relative h-8 w-8 shrink-0">
              <img
                alt="Chat with us"
                src="/gujju-footer/whatsapp.svg"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-sm font-semibold whitespace-nowrap">{t("footer.chatWhatsApp", "Chat with us")}</span>
            <span className="absolute -z-10 h-10 w-10 animate-ping rounded-full bg-green-400 opacity-20 left-1 top-1"></span>
          </a>
        </div>
      </footer>
    );
  }

  // TECHNOHEAVEN DEDICATED MODERN FOOTER (all inner pages)
  if (isTechnoheaven) {
    const rawLogo = branding.logoUrl || branding.logo || "";
    const technoLogo =
      typeof rawLogo === "string" && /^(https?:|\/)/i.test(rawLogo.trim())
        ? rawLogo.trim()
        : "https://stagingimage.technoheaven.com/uploads/2d10d5d6-5278-817d-ddf1-3a2036a6c997/WebsiteMaster/iconId/5c478130-81dd-4b6d-b505-e63e51faaa76_technologomain.svg";

    const thPhone = contacts.phones[0]?.value || "+971 4 123 4567";
    const thEmail = contacts.emails[0]?.value || "contact@technoheaven.com";
    const thLocation = geo.displayLocation || "Dubai, United Arab Emirates";

    const thModules = [
      { label: "Hotels", href: "/hotels" },
      { label: "Flights", href: "/flights" },
      { label: "Holiday Packages", href: "/packages" },
      { label: "Tours & Activities", href: "/tours" },
      { label: "Airport Transfers", href: "/transfers" },
      { label: "Express Visas", href: "/visas" },
    ];

    const thCompanyLinks = [
      { label: "About Technoheaven", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "My Bookings", href: "/my-bookings" },
      { label: "Wishlist", href: "/wishlist" },
    ];

    return (
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-300 font-body">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Brand & Contact */}
            <div className="space-y-4">
              <Link
                href="/"
                className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm"
              >
                <img
                  src={technoLogo}
                  alt="Technoheaven Logo"
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Leading Global Travel Technology Solution connecting agencies and travelers worldwide with curated hotels, flight fares, holiday packages, private transfers, and digital visa services.
              </p>
              <div className="space-y-2 pt-2 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <span className="text-[#00aacf] text-sm shrink-0">📍</span>
                  <span className="leading-snug">{thLocation}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#00aacf] text-sm shrink-0">📞</span>
                  <a
                    href={`tel:${thPhone.replace(/[^\d+]/g, "")}`}
                    className="hover:text-[#00aacf] transition-colors font-medium"
                  >
                    {thPhone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#00aacf] text-sm shrink-0">✉️</span>
                  <a
                    href={`mailto:${thEmail}`}
                    className="hover:text-[#00aacf] transition-colors font-medium"
                  >
                    {thEmail}
                  </a>
                </div>
              </div>
            </div>

            {/* Column 2: Travel Modules */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Travel Solutions
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {thModules.map((m) => (
                  <li key={m.href}>
                    <Link
                      href={m.href}
                      className="hover:text-[#00aacf] transition-colors flex items-center gap-1.5"
                    >
                      <span className="text-[#00aacf]">›</span> {m.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Company */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
                Company & Account
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {thCompanyLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-[#00aacf] transition-colors flex items-center gap-1.5"
                    >
                      <span className="text-slate-500">›</span> {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Global Distribution & Settings */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Partner Network
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct API/XML distribution with 24/7 booking desk assistance, instant e-vouchers, and transparent multi-currency support.
              </p>
              <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span>Currency:</span>
                  <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                    {currencyCode} {currencySymbol ? `(${currencySymbol})` : ""}
                  </span>
                </div>
                <div>Region: {thLocation}</div>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              {branding.footerCopyright ||
                branding.copyright ||
                `© ${new Date().getFullYear()} Technoheaven. All rights reserved.`}
            </p>
            <div className="flex items-center gap-4 text-xs">
              <Link href="/about" className="hover:text-slate-300">
                About Technoheaven
              </Link>
              <span>•</span>
              <Link href="/contact" className="hover:text-slate-300">
                Support
              </Link>
            </div>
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
