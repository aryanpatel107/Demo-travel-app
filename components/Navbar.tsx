"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { config as staticAppConfig } from "@/config";

const LANGUAGES = [
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "MS", label: "Bahasa Melayu", flag: "🇲🇾" },
  { code: "HI", label: "हिन्दी", flag: "🇮🇳" },
  { code: "AR", label: "العربية", flag: "🇦🇪" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    brandKey,
    branding,
    remoteConfig,
    contacts,
    primaryColor,
  } = useAppConfig();
  const website = (remoteConfig?.website as Record<string, unknown> | undefined) || {};
  const { wishlistCount } = useWishlist();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [mounted, setMounted] = useState(false);

  const currencyRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const isTripGo =
    brandKey === "travelpro" ||
    branding.name?.toLowerCase().includes("tripgo") ||
    String(website?.name || "").toLowerCase().includes("tripgo") ||
    String(website?.fullName || "").toLowerCase().includes("tripgo") ||
    (typeof window !== "undefined" && window.location?.hostname?.includes("tripgo"));

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const savedTheme = window.localStorage.getItem("theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
        setIsDarkMode(true);
        document.documentElement.classList.add("dark");
      }
      const savedLang = window.localStorage.getItem("theme_lang");
      if (savedLang) {
        setSelectedLang(savedLang);
      }
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("theme", "light");
    }
  };

  const resolvedPrimary =
    primaryColor ||
    branding.primaryColor ||
    (isTripGo ? "#FF932C" : staticAppConfig.colors?.primary || "#2882c5");

  const base =
    (typeof website.staticPath === "string" && website.staticPath.trim()) ||
    (typeof website.serviceImageCdnPath === "string" && website.serviceImageCdnPath.trim()) ||
    "https://d21bqxhdty55n7.cloudfront.net/uploads/";

  // Contact Info
  const defaultPhone = isTripGo ? "+6017 496 9786" : "+91 99988 87766";
  const contactPhone = contacts?.phones?.[0]?.value;
  const rawPhone =
    (typeof website.phoneNo === "string" && website.phoneNo) ||
    contactPhone ||
    defaultPhone;

  // Clean formatted phone display
  const displayPhone =
    isTripGo && rawPhone.includes("496")
      ? "+6017 496 9786"
      : rawPhone;

  const phoneLink = `tel:${displayPhone.replace(/[\s\-()]/g, "")}`;

  const defaultEmail = isTripGo ? "support@tripgoasia.com" : "care@gujjutours.com";
  const contactEmail = contacts?.emails?.[0]?.value;
  const displayEmail =
    (typeof website.email === "string" && website.email) ||
    contactEmail ||
    defaultEmail;
  const emailLink = `mailto:${displayEmail}`;

  // Currency
  const initialCurrency = isTripGo ? "USD" : "INR";
  const [currentCurrency, setCurrentCurrency] = useState(initialCurrency);

  const defaultCurrencyList = isTripGo
    ? ["USD", "MYR", "INR", "EUR", "GBP"]
    : ["INR", "USD", "EUR", "AED"];

  const dynamicCurrencies =
    Array.isArray(remoteConfig?.websiteCurrency) && remoteConfig.websiteCurrency.length > 0
      ? (remoteConfig.websiteCurrency as Array<Record<string, unknown> | string>)
          .map((c) =>
            typeof c === "string" ? c.trim() : String(c?.code || c?.currencyCode || c?.value || "").trim()
          )
          .filter(Boolean)
      : defaultCurrencyList;

  const currencyOptions = Array.from(new Set([initialCurrency, ...dynamicCurrencies]));

  // Logo: Authentic TripGoAsia SVG logo
  const officialTripGoLogo = "/tripgoasia-logo.svg";
  const remoteTripGoLogo =
    "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/iconId/388648ed-fca5-4b63-95c8-9d3386ad8e4c_logo.svg";

  const rawLogo = isTripGo
    ? officialTripGoLogo
    : (typeof website.icon === "string" && website.icon.trim()) ||
      (typeof website.faviconImagePath === "string" && website.faviconImagePath.trim()) ||
      (typeof website.darkThemeLogoPath === "string" && website.darkThemeLogoPath.trim()) ||
      branding.logoUrl ||
      branding.logo ||
      staticAppConfig.logo;

  const isImagePath = Boolean(
    rawLogo && (rawLogo.includes("/") || rawLogo.includes(".") || rawLogo.startsWith("http"))
  );

  const logoUrl = isTripGo
    ? officialTripGoLogo
    : rawLogo && isImagePath
    ? /^(https?:|\/\/|data:)/i.test(rawLogo)
      ? rawLogo
      : `${base.replace(/\/?$/, "/")}${rawLogo.replace(/^\//, "")}`
    : null;

  useEffect(() => {
    setImageError(false);
  }, [logoUrl]);

  // Brand Name
  const brandName = isTripGo
    ? "Tripgoasia"
    : (typeof website?.name === "string" && website.name.trim()) ||
      (typeof website?.fullName === "string" && website.fullName.trim()) ||
      branding.name?.trim() ||
      "GujjuTours";

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full font-body shadow-sm">
      {/* ========================================================
          1) TOP CONTACT & UTILITY BAR (Phone, Email, Language, Dark Mode)
          ======================================================== */}
      <div
        className="w-full text-white text-xs font-medium"
        style={{ backgroundColor: resolvedPrimary }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-1.5">
          {/* Left: Phone & Email */}
          <div className="flex items-center gap-3 sm:gap-6">
            <a
              href={phoneLink}
              className="flex items-center gap-1.5 hover:underline transition-opacity hover:opacity-90 tracking-wide text-[11px] sm:text-xs"
              title="Call customer support"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 shrink-0 opacity-90"
              >
                <path
                  fillRule="evenodd"
                  d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{displayPhone}</span>
            </a>

            <span className="opacity-40 hidden sm:inline">|</span>

            <a
              href={emailLink}
              className="hidden sm:flex items-center gap-1.5 hover:underline transition-opacity hover:opacity-90 text-[11px] sm:text-xs"
              title="Email customer support"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5 shrink-0 opacity-90"
              >
                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
              </svg>
              <span>{displayEmail}</span>
            </a>
          </div>

          {/* Right: Language Selector & Dark Mode Toggle */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Language Dropdown */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 rounded-full bg-white/20 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-semibold hover:bg-white/30 transition-colors"
                aria-expanded={langOpen}
              >
                <span>🌐</span>
                <span>{selectedLang}</span>
                <span className="text-[9px] opacity-75">▼</span>
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-1 w-36 rounded-xl border border-slate-100 bg-white py-1 text-slate-800 shadow-xl ring-1 ring-black/5 z-50">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setSelectedLang(l.code);
                        if (typeof window !== "undefined") {
                          window.localStorage.setItem("theme_lang", l.code);
                        }
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-semibold hover:bg-slate-50 ${
                        selectedLang === l.code ? "text-orange-600 font-bold bg-orange-50/60" : ""
                      }`}
                    >
                      <span>{l.flag}</span>
                      <span>{l.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <span className="text-sm">🌙</span>
              ) : (
                <span className="text-sm">☼</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          2) MAIN NAVBAR (Logo, Currency, Cart, Wishlist, Login)
          ======================================================== */}
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 gap-4">
          {/* Left: Branded Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 min-w-0"
            aria-label={`${brandName} Home`}
          >
            {logoUrl && !imageError ? (
              <img
                src={logoUrl}
                alt={`${brandName} Logo`}
                className="h-8 w-auto max-h-8 shrink-0 object-contain sm:h-10 sm:max-h-10 max-w-[140px] sm:max-w-[200px]"
                onError={() => {
                  if (isTripGo && logoUrl === officialTripGoLogo) {
                    // Try fallback remote SVG
                    setImageError(false);
                  } else {
                    setImageError(true);
                  }
                }}
              />
            ) : isTripGo ? (
              <img
                src={remoteTripGoLogo}
                alt="Tripgoasia Logo"
                className="h-8 w-auto max-h-8 shrink-0 object-contain sm:h-10 sm:max-h-10 max-w-[140px] sm:max-w-[200px]"
              />
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span
                  className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl text-white font-black text-base sm:text-lg shadow-sm"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  {brandName.charAt(0).toUpperCase()}
                </span>
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 truncate max-w-[125px] sm:max-w-none">
                  {brandName}
                </span>
              </div>
            )}
          </Link>

          {/* Right: Currency | Cart | Wishlist | Login */}
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0">
            {/* Currency Selector */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setCurrencyOpen(!currencyOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 sm:px-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 hover:border-slate-300"
                aria-expanded={currencyOpen}
              >
                <span className="text-[11px] opacity-70">💵</span>
                <span>{currentCurrency}</span>
                <span className="text-[9px] text-slate-400">▼</span>
              </button>

              {currencyOpen && (
                <div className="absolute right-0 mt-1.5 w-24 rounded-xl border border-slate-100 bg-white py-1 shadow-xl ring-1 ring-black/5 z-50">
                  {currencyOptions.map((cur) => (
                    <button
                      key={`cur-${cur}`}
                      type="button"
                      onClick={() => {
                        setCurrentCurrency(cur);
                        setCurrencyOpen(false);
                      }}
                      className={`block w-full px-3 py-1.5 text-left text-xs font-semibold ${
                        currentCurrency === cur
                          ? "bg-orange-50 text-[#FF932C]"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Icon */}
            <Link
              href="/cart"
              className="relative flex items-center justify-center h-9 w-9 rounded-full text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title="View Cart"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="h-5 w-5"
                strokeWidth="1.8"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span
                className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white shadow-sm"
                style={{ backgroundColor: resolvedPrimary }}
              >
                0
              </span>
            </Link>

            {/* Wishlist Link (ONLY visible when logged in) */}
            {mounted && user && (
              <Link
                href="/wishlist"
                id="navbar-wishlist-link"
                className={`relative flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                  isActiveLink("/wishlist")
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
                title="My Wishlist"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill={wishlistCount > 0 ? "#e11d48" : "none"}
                  stroke={wishlistCount > 0 ? "#e11d48" : "currentColor"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
                <span className="hidden md:inline">Wishlist</span>
                {wishlistCount > 0 && (
                  <span
                    id="wishlist-badge-count"
                    className="flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white bg-rose-600"
                  >
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            {/* Login / Auth Button */}
            <div className="flex items-center">
              {!mounted ? (
                <div className="h-9 w-20 rounded-full bg-slate-100 animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex flex-col text-right">
                    <span className="text-xs font-bold text-slate-900 leading-tight">
                      {user.name.split(" ")[0]}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Member
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      router.push("/login");
                    }}
                    className="flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-all hover:bg-red-50 hover:border-red-200 hover:text-red-600"
                  >
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex h-9 items-center justify-center rounded-full border-2 border-[#FF932C] bg-white px-4 sm:px-5 text-xs sm:text-sm font-bold text-[#FF932C] shadow-sm transition-all hover:bg-[#FF932C] hover:text-white"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
