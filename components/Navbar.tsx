"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { config as staticAppConfig } from "@/config";
import {
  useLocalization,
  type CurrencyCode,
  type LanguageCode,
  CURRENCIES,
  LANGUAGES as LOCALIZED_LANGUAGES,
} from "@/components/localization/LocalizationContext";
import { triggerToast } from "@/components/ui/Toast";
import { moduleHref } from "@/lib/navigation";

const LANGUAGES = [
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "GU", label: "ગુજરાતી", flag: "🇮🇳" },
  { code: "HI", label: "हिन्दी", flag: "🇮🇳" },
];

const TRIPGO_NAV_ITEMS = [
  {
    name: "Attractions",
    code: "TOUR",
    href: "/tours",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/73799076-be0a-47b3-988a-fc7edc4666f8_activities-icon_R.webp",
  },
  {
    name: "Car Rental",
    code: "CARRENTAL",
    href: "/car-rental",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/119e30a8-13ba-48bd-88df-f4182cc3e15f_Car-Rental-Icon_R.webp",
  },
  {
    name: "Airport Transfer",
    code: "TRANSFER",
    href: "/transfers",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/896aa601-51ca-4a9c-89bf-efeaf0b0e9d0_Airport-Transfer-Icon_R.webp",
  },
  {
    name: "Hotels",
    code: "HOTEL",
    href: "/hotels",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/3ea091f3-c8a5-4e50-839f-f6e1a40dc66e_Hotel-Icon_R.webp",
  },
  {
    name: "Holidays",
    code: "PACKAGE",
    href: "/packages",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/8877fd3f-1af1-4e53-845a-c1328a56e7eb_Holidays-Icon_R.webp",
  },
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
  const {
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
  } = useLocalization();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [mounted, setMounted] = useState(false);

  const currencyRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const helplineRef = useRef<HTMLDivElement>(null);
  const tripGoLangCurrencyRef = useRef<HTMLDivElement>(null);
  const tripGoUserMenuRef = useRef<HTMLDivElement>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const mainHeaderRef = useRef<HTMLElement>(null);
  const popoverOpenRef = useRef(false);

  // TripGoAsia Header State
  const [helplineOpen, setHelplineOpen] = useState(false);
  const [tripGoLangCurrencyOpen, setTripGoLangCurrencyOpen] = useState(false);
  const [tripGoUserMenuOpen, setTripGoUserMenuOpen] = useState(false);
  const [navSearchQuery, setNavSearchQuery] = useState("");
  const [activeTripGoModule, setActiveTripGoModule] = useState<string>("HOTEL");
  const [isListening, setIsListening] = useState(false);

  popoverOpenRef.current =
    mobileOpen ||
    currencyOpen ||
    langOpen ||
    helplineOpen ||
    tripGoLangCurrencyOpen ||
    tripGoUserMenuOpen;

  // 1. Initial state & Sentinel IntersectionObserver for scrolled state
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Initial state computation from window.scrollY
    const initialY = window.scrollY;
    if (mainHeaderRef.current) {
      mainHeaderRef.current.dataset.scrolled = initialY > 0 ? "true" : "false";
      mainHeaderRef.current.dataset.hidden = "false";
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (mainHeaderRef.current) {
          mainHeaderRef.current.dataset.scrolled = entry.isIntersecting ? "false" : "true";
        }
      },
      { threshold: [0], rootMargin: "0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // 2. ResizeObserver to set --header-h on :root
  useEffect(() => {
    if (!mainHeaderRef.current || typeof window === "undefined") return;
    const headerEl = mainHeaderRef.current;

    const updateHeight = () => {
      const h = Math.round(headerEl.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty("--header-h", `${h}px`);
      }
    };

    updateHeight();

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const h = Math.round(entry.borderBoxSize?.[0]?.blockSize || entry.contentRect.height);
        if (h > 0) {
          document.documentElement.style.setProperty("--header-h", `${h}px`);
        }
      }
    });

    ro.observe(headerEl);
    return () => ro.disconnect();
  }, []);

  // 3. Hide on scroll down / show on scroll up (MOBILE ONLY < 768px)
  useEffect(() => {
    if (typeof window === "undefined") return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const delta = currentScrollY - lastScrollY;

          // Always show when scrollY < 120
          if (currentScrollY < 120) {
            if (mainHeaderRef.current) {
              mainHeaderRef.current.dataset.hidden = "false";
            }
            lastScrollY = currentScrollY;
            ticking = false;
            return;
          }

          // Ignore deltas under 8px
          if (Math.abs(delta) < 8) {
            ticking = false;
            return;
          }

          // Mobile only (< 768px)
          if (window.innerWidth < 768 && mainHeaderRef.current) {
            // Never hide while a popover/sheet/menu is open
            const isMenuOrPopoverOpen =
              popoverOpenRef.current ||
              Boolean(
                document.querySelector(
                  '[data-radix-popper-content-wrapper], [role="dialog"], [aria-modal="true"], [data-state="open"], [data-popup-open="true"]'
                )
              );

            // Or an input inside the header has focus
            const activeEl = document.activeElement;
            const isHeaderInputFocused = Boolean(
              activeEl &&
              mainHeaderRef.current.contains(activeEl) &&
              (activeEl.tagName === "INPUT" ||
                activeEl.tagName === "SELECT" ||
                activeEl.tagName === "TEXTAREA")
            );

            if (delta > 0 && !isMenuOrPopoverOpen && !isHeaderInputFocused) {
              // Scrolling down past 120px -> hide
              mainHeaderRef.current.dataset.hidden = "true";
            } else if (delta < 0) {
              // Scrolling up -> show
              mainHeaderRef.current.dataset.hidden = "false";
            }
          } else if (mainHeaderRef.current) {
            // Desktop: always visible
            mainHeaderRef.current.dataset.hidden = "false";
          }

          lastScrollY = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTripGo =
    brandKey === "travelpro" ||
    branding.name?.toLowerCase().includes("tripgo") ||
    String(website?.name || "").toLowerCase().includes("tripgo") ||
    String(website?.fullName || "").toLowerCase().includes("tripgo") ||
    (typeof window !== "undefined" && window.location?.hostname?.includes("tripgo"));

  const isTechnoheaven =
    brandKey === "mytravel" ||
    branding.name?.toLowerCase().includes("techno") ||
    String(website?.name || "").toLowerCase().includes("techno") ||
    String(website?.fullName || "").toLowerCase().includes("techno") ||
    (typeof window !== "undefined" &&
      (window.location?.hostname?.includes("techno") ||
        window.location?.search?.includes("mytravel") ||
        window.location?.search?.includes("techno")));

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const savedTheme = window.localStorage.getItem("theme");
      const darkActive = savedTheme === "dark" || document.documentElement.classList.contains("dark");
      setIsDarkMode(darkActive);
      if (darkActive) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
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
      if (helplineRef.current && !helplineRef.current.contains(e.target as Node)) {
        setHelplineOpen(false);
      }
      if (tripGoLangCurrencyRef.current && !tripGoLangCurrencyRef.current.contains(e.target as Node)) {
        setTripGoLangCurrencyOpen(false);
      }
      if (tripGoUserMenuRef.current && !tripGoUserMenuRef.current.contains(e.target as Node)) {
        setTripGoUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    const currentlyDark = document.documentElement.classList.contains("dark");
    const next = !currentlyDark;
    setIsDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("theme", "light");
    }
    window.dispatchEvent(new CustomEvent("app_theme_change", { detail: { dark: next } }));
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

  // Currency Options
  const currencyOptions: CurrencyCode[] = isTripGo
    ? ["USD", "INR", "EUR", "GBP", "AED"]
    : ["INR", "AED", "USD", "EUR", "GBP"];

  // Logo: Authentic TripGoAsia & GujjuTours SVG logos
  const officialTripGoLogo = "/tripgoasia-logo.svg";
  const remoteTripGoLogo =
    "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/iconId/388648ed-fca5-4b63-95c8-9d3386ad8e4c_logo.svg";
  const officialGujjuLogo = "/gujjutours-logo.svg";
  const remoteGujjuLogo =
    "https://d3bfv5x1dw8ekm.cloudfront.net/uploads/a29cd3ee-d050-a34a-3a53-3a20e4faf5f3/WebsiteMaster/iconId/fdad654c-a4f9-4abc-8633-b23a28a38107_gujju-logo.svg";

  const rawLogo = isTripGo
    ? officialTripGoLogo
    : !isTechnoheaven
      ? officialGujjuLogo
      : (typeof website.darkThemeLogoPath === "string" && website.darkThemeLogoPath.trim()) ||
      branding.logoUrl ||
      branding.logo ||
      staticAppConfig.logo;

  const isImagePath = Boolean(
    rawLogo && (rawLogo.includes("/") || rawLogo.includes(".") || rawLogo.startsWith("http"))
  );

  const logoUrl = isTripGo
    ? officialTripGoLogo
    : !isTechnoheaven
      ? officialGujjuLogo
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

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (pathname.startsWith("/tours")) {
      setActiveTripGoModule("TOUR");
    } else if (pathname.startsWith("/car-rental")) {
      setActiveTripGoModule("CARRENTAL");
    } else if (pathname.startsWith("/transfers")) {
      setActiveTripGoModule("TRANSFER");
    } else if (pathname.startsWith("/hotels")) {
      setActiveTripGoModule("HOTEL");
    } else if (pathname.startsWith("/packages")) {
      setActiveTripGoModule("PACKAGE");
    } else {
      const sp = new URLSearchParams(window.location.search);
      const m = (sp.get("module") || sp.get("tab") || "").toUpperCase();
      if (m) {
        if (m.includes("TOUR") || m.includes("ATTRACTION")) setActiveTripGoModule("TOUR");
        else if (m.includes("CAR") || m.includes("CARRENTAL")) setActiveTripGoModule("CARRENTAL");
        else if (m.includes("TRANSFER")) setActiveTripGoModule("TRANSFER");
        else if (m.includes("HOTEL")) setActiveTripGoModule("HOTEL");
        else if (m.includes("PACKAGE") || m.includes("HOLIDAY")) setActiveTripGoModule("PACKAGE");
      } else if (pathname === "/") {
        setActiveTripGoModule("HOTEL");
      }
    }

    const handleCustomChange = (e: Event) => {
      const ce = e as CustomEvent<{ module: string }>;
      if (ce.detail?.module) {
        setActiveTripGoModule(ce.detail.module.toUpperCase());
      }
    };
    window.addEventListener("tripgo_module_change", handleCustomChange);
    return () => window.removeEventListener("tripgo_module_change", handleCustomChange);
  }, [pathname]);

  const handleTripGoModuleClick = (code: string, href: string) => {
    setActiveTripGoModule(code);
    if (pathname === "/") {
      router.replace(moduleHref(code), { scroll: false });
      window.dispatchEvent(
        new CustomEvent("tripgo_module_change", { detail: { module: code } })
      );
    } else {
      router.push(moduleHref(code));
    }
  };

  const handleVoiceSearch = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      alert("Voice search is not supported on this browser.");
      return;
    }
    try {
      const recognition = new SpeechRecognitionClass();
      recognition.lang = "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
      setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = (event?.results?.[0]?.[0]?.transcript || "") as string;
        setNavSearchQuery(transcript);
        setIsListening(false);
        if (transcript.trim()) {
          router.push(`/tours?search=${encodeURIComponent(transcript.trim())}`);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (navSearchQuery.trim()) {
      router.push(`/tours?search=${encodeURIComponent(navSearchQuery.trim())}`);
    }
  };

  if (isTechnoheaven && pathname === "/") {
    return null;
  }

  if (isTripGo) {
    return (
      <>
        {/* Sentinel element (1px, at the very top of the page) */}
        <div
          ref={sentinelRef}
          data-header-sentinel="true"
          className="w-full h-[1px] pointer-events-none opacity-0 -mb-[1px]"
          aria-hidden="true"
        />
        <header
          ref={mainHeaderRef}
          data-main-header="true"
          data-scrolled="false"
          data-hidden="false"
          className="sticky top-0 z-40 w-full font-body bg-white shadow-sm border-b border-slate-100"
        >
          {/* ROW 1: Logo & Utility Bar */}
          <div data-header-inner="true" className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 gap-3">
            {/* Logo on Left */}
            <Link
              href="/"
              data-header-logo="true"
              className="flex shrink-0 items-center gap-2"
              aria-label="Tripgoasia Home"
            >
            <img
              src={logoUrl && !imageError ? logoUrl : remoteTripGoLogo}
              alt="Tripgoasia Logo"
              className="h-7 sm:h-8 w-auto max-h-8 shrink-0 object-contain"
              onError={() => setImageError(true)}
            />
          </Link>

          {/* Right Utility Group: Helpline | English/USD | Sun | User | Divider | Cart */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 1. Helpline pill button */}
            <div className="relative" ref={helplineRef}>
              <button
                type="button"
                onClick={() => setHelplineOpen(!helplineOpen)}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 sm:px-3.5 py-1 sm:py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
                aria-expanded={helplineOpen}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 text-slate-500"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <span>Helpline</span>
              </button>

              {helplineOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl ring-1 ring-black/5 z-50">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
                    Customer Support 24/7
                  </div>
                  <a
                    href={phoneLink}
                    className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-orange-50/70 transition-colors text-slate-800 hover:text-[#FF932C]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100/70 text-orange-600 text-xs">
                      📞
                    </span>
                    <div>
                      <div className="text-xs font-bold">{displayPhone}</div>
                      <div className="text-[10px] text-slate-400">Call / WhatsApp Support</div>
                    </div>
                  </a>
                  <a
                    href={emailLink}
                    className="flex items-center gap-2.5 rounded-xl p-2 hover:bg-orange-50/70 transition-colors text-slate-800 hover:text-[#FF932C]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100/70 text-orange-600 text-xs">
                      ✉️
                    </span>
                    <div>
                      <div className="text-xs font-bold">{displayEmail}</div>
                      <div className="text-[10px] text-slate-400">Official Email Support</div>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* 2. Combined Language & Currency Dropdown */}
            <div className="relative" ref={tripGoLangCurrencyRef}>
              <button
                type="button"
                onClick={() => setTripGoLangCurrencyOpen(!tripGoLangCurrencyOpen)}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 sm:px-3.5 py-1 sm:py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
                aria-expanded={tripGoLangCurrencyOpen}
              >
                <span>
                  {LANGUAGES.find((l) => l.code === language)?.label || "English"} / {currency}
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-3.5 w-3.5 text-slate-400"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {tripGoLangCurrencyOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl ring-1 ring-black/5 z-50">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                    Language
                  </div>
                  <div className="grid grid-cols-1 gap-1 mb-2.5">
                    {LANGUAGES.map((l) => (
                      <button
                        key={`tg-l-${l.code}`}
                        type="button"
                        onClick={() => {
                          setLanguage(l.code as LanguageCode);
                          triggerToast(`Language changed to ${l.label}`, "info");
                        }}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${language === l.code
                            ? "bg-orange-50 text-[#FF932C]"
                            : "text-slate-700 hover:bg-slate-50"
                          }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{l.flag}</span>
                          <span>{l.label}</span>
                        </span>
                        {language === l.code && <span className="text-orange-500 font-bold">✓</span>}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-1">
                    Currency
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {currencyOptions.map((cur) => (
                      <button
                        key={`tg-c-${cur}`}
                        type="button"
                        onClick={() => {
                          setCurrency(cur as CurrencyCode);
                          setTripGoLangCurrencyOpen(false);
                          triggerToast(`Currency changed to ${cur}`, "info");
                        }}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${currency === cur
                            ? "bg-orange-50 text-[#FF932C]"
                            : "text-slate-700 hover:bg-slate-50"
                          }`}
                      >
                        <span>{cur}</span>
                        {currency === cur && <span className="text-orange-500 font-bold">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Dark / Light mode toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              )}
            </button>

            {/* 4. User Account Circle Button */}
            <div className="relative" ref={tripGoUserMenuRef}>
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    router.push("/login");
                  } else {
                    setTripGoUserMenuOpen(!tripGoUserMenuOpen);
                  }
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
                title={user ? user.name : "Sign In / Register"}
                aria-label="User account"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>

              {tripGoUserMenuOpen && user && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{user.email}</div>
                  </div>
                  <Link
                    href="/my-bookings"
                    onClick={() => setTripGoUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <span>📦</span> My Bookings
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setTripGoUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <span>❤️</span> Wishlist
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setTripGoUserMenuOpen(false);
                      await logout();
                      router.push("/login");
                    }}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left"
                  >
                    <span>🚪</span> Logout
                  </button>
                </div>
              )}
            </div>

            {/* 5. Subtle Divider Line */}
            <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

            {/* 6. Shopping Cart Icon */}
            <Link
              href="/cart"
              className="relative flex items-center justify-center h-8 w-8 text-slate-700 hover:text-slate-900 transition-colors"
              title="View Cart"
              aria-label="Shopping Cart"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </Link>
          </div>
        </div>

        {/* ROW 2: Attached Modules + Search Bar */}
        <div className="border-t border-slate-100 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 gap-4">
            {/* Left: 5 Module Tabs */}
            <div className="no-scrollbar flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-0.5">
              {TRIPGO_NAV_ITEMS.map((mod) => {
                const isActive = activeTripGoModule === mod.code;
                return (
                  <button
                    key={`nav-tg-mod-${mod.code}`}
                    type="button"
                    onClick={() => handleTripGoModuleClick(mod.code, mod.href)}
                    className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${isActive
                        ? "bg-white text-[#FF932C] shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-100 ring-1 ring-black/5"
                        : "text-slate-700 hover:text-slate-900 hover:bg-slate-50 border border-transparent"
                      }`}
                  >
                    <img
                      src={mod.icon}
                      alt={mod.name}
                      className="h-4 w-4 sm:h-5 sm:w-5 object-contain"
                    />
                    <span>{mod.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Right: Search Input with Voice Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative min-w-[200px] sm:min-w-[260px] md:min-w-[280px]"
            >
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search tours..."
                value={navSearchQuery}
                onChange={(e) => setNavSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-9 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition-all"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors ${isListening
                    ? "text-red-500 animate-pulse"
                    : "text-slate-400 hover:text-orange-500"
                  }`}
                title={isListening ? "Listening..." : "Voice Search"}
                aria-label="Voice Search"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </header>
    </>
    );
  }

  return (
    <>
      {/* Sentinel element (1px, at the very top of the page) */}
      <div
        ref={sentinelRef}
        data-header-sentinel="true"
        className="w-full h-[1px] pointer-events-none opacity-0 -mb-[1px]"
        aria-hidden="true"
      />

      {/* ========================================================
          1) TOP CONTACT & UTILITY BAR (Phone, Email, Language, Dark Mode)
          ======================================================== */}
      <div
        data-contact-bar="true"
        className="w-full text-white text-xs font-medium relative z-50"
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
                <span>{language}</span>
                <span className="text-[9px] opacity-75">▼</span>
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-1.5 w-40 rounded-xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 text-slate-800 dark:text-slate-100 shadow-xl ring-1 ring-black/5 z-[60]">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLanguage(l.code as LanguageCode);
                        setLangOpen(false);
                        triggerToast(`Language changed to ${l.label}`, "info");
                      }}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer ${language === l.code ? "font-bold bg-slate-50 dark:bg-slate-800 text-sky-600 dark:text-sky-400" : ""
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{l.flag}</span>
                        <span>{l.label}</span>
                      </span>
                      {language === l.code && <span className="text-sky-600 dark:text-sky-400 font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-colors cursor-pointer"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? (
                <span className="text-sm" aria-hidden="true">☀️</span>
              ) : (
                <span className="text-sm" aria-hidden="true">🌙</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          2) MAIN NAVBAR (Logo, Currency, Cart, Wishlist, Login)
          ======================================================== */}
      <header
        ref={mainHeaderRef}
        data-main-header="true"
        data-scrolled="false"
        data-hidden="false"
        className="sticky top-0 z-40 w-full font-body bg-white border-b border-slate-100"
      >
        <div
          data-header-inner="true"
          className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 py-2 gap-4"
        >
          {/* Left: Branded Logo */}
          <Link
            href="/"
            data-header-logo="true"
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 min-w-0"
            aria-label={`${brandName} Home`}
          >
            {logoUrl && !imageError ? (
              <img
                src={logoUrl}
                alt={`${brandName} Logo`}
                className="h-7 sm:h-8 md:h-8.5 w-auto shrink-0 object-contain max-w-[160px] sm:max-w-[220px]"
                onError={() => {
                  if (isTripGo && logoUrl === officialTripGoLogo) {
                    setImageError(false);
                  } else if (!isTripGo && !isTechnoheaven && logoUrl !== officialGujjuLogo) {
                    // Try fallback official Gujju logo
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
                className="h-7 sm:h-9 md:h-10 w-auto shrink-0 object-contain max-w-[160px] sm:max-w-[220px]"
              />
            ) : isTechnoheaven ? (
              <img
                src="https://stagingimage.technoheaven.com/uploads/2d10d5d6-5278-817d-ddf1-3a2036a6c997/WebsiteMaster/iconId/5c478130-81dd-4b6d-b505-e63e51faaa76_technologomain.svg"
                alt="Technoheaven Logo"
                className="h-7 sm:h-9 w-auto max-h-7 sm:max-h-9 shrink-0 object-contain max-w-[140px] sm:max-w-[200px]"
              />
            ) : (
              <img
                src={officialGujjuLogo}
                alt={`${brandName} Logo`}
                className="h-7 sm:h-9 md:h-10 w-auto shrink-0 object-contain max-w-[160px] sm:max-w-[220px]"
                onError={() => setImageError(true)}
              />
            )}
          </Link>

          {/* Right: Currency | Cart | Wishlist | Login */}
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">
            {/* Currency Selector */}
            <div className="relative" ref={currencyRef}>
              <button
                type="button"
                onClick={() => setCurrencyOpen(!currencyOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 bg-slate-50/80 dark:bg-neutral-900 px-2 py-1.5 sm:px-2.5 text-xs font-bold text-slate-700 dark:text-neutral-100 transition-colors hover:bg-slate-100 dark:hover:bg-neutral-800 hover:border-slate-300 dark:hover:border-neutral-600 cursor-pointer"
                aria-expanded={currencyOpen}
              >
                <span className="text-[11px] opacity-80">💵</span>
                <span>{currency}</span>
                <span className="text-[9px] text-slate-400 dark:text-neutral-400">▼</span>
              </button>

              {currencyOpen && (
                <div className="absolute right-0 mt-1.5 w-28 rounded-xl border border-slate-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-1 shadow-xl ring-1 ring-black/5 z-50">
                  {currencyOptions.map((cur) => (
                    <button
                      key={`cur-${cur}`}
                      type="button"
                      onClick={() => {
                        setCurrency(cur as CurrencyCode);
                        setCurrencyOpen(false);
                        triggerToast(`Currency changed to ${cur}`, "info");
                      }}
                      className={`block w-full px-3 py-1.5 text-left text-xs font-semibold cursor-pointer ${currency === cur ? "font-bold bg-slate-50 dark:bg-neutral-800 text-slate-900 dark:text-white" : "text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-800"
                        }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Icon (TripGoAsia exclusive) */}
            {isTripGo && (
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
            )}

            {/* My Bookings Portal */}
            <Link
              href="/my-bookings"
              className={`flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all ${isActiveLink("/my-bookings")
                  ? "bg-slate-100 text-slate-900 font-bold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              title="My Bookings & Vouchers"
            >
              <span>🎫</span>
              <span className="hidden sm:inline">{t("nav.myBookings", "My Bookings")}</span>
            </Link>

            {/* Wishlist Link (ONLY visible when logged in) */}
            {mounted && user && (
              <Link
                href="/wishlist"
                id="navbar-wishlist-link"
                className={`relative flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all ${isActiveLink("/wishlist")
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
                <span className="hidden md:inline">{t("nav.wishlist", "Wishlist")}</span>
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
                      {t("nav.member", "Member")}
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
                    <span>{t("nav.logout", "Logout")}</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex h-9 items-center justify-center rounded-full border-2 bg-white dark:bg-black px-4 sm:px-5 text-xs sm:text-sm font-bold shadow-sm transition-all hover:text-white"
                  style={{
                    borderColor: resolvedPrimary,
                    color: resolvedPrimary,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = resolvedPrimary;
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '';
                    e.currentTarget.style.color = resolvedPrimary;
                  }}
                >
                  {t("nav.login", "Login")}
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
