"use client";

import { FormEvent, RefObject, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getResolvedNavItems } from "@/types/remoteConfig";
import {
  getHotels,
  getTours,
  getPackages,
  getTransfers,
  getFlightOffers,
  getCarRentals,
  getCruises,
  getVisas,
} from "@/lib/moduleDataService";

const ASSETS_BASE = "/assets";
const TECHNO_FALLBACK_LOGO =
  "https://stagingimage.technoheaven.com/uploads/2d10d5d6-5278-817d-ddf1-3a2036a6c997/WebsiteMaster/iconId/5c478130-81dd-4b6d-b505-e63e51faaa76_technologomain.svg";

interface HeroCardItem {
  id: string;
  title: string;
  subtitle: string;
  city: string;
  image: string;
  fallbackImage: string;
  detailHref: string;
}

interface ModuleConfigMeta {
  code: string;
  label: string;
  route: string;
  headlineLine1: string;
  headlineLine2: string;
  sectionTitle: string;
  field1Label: string;
  date1Label: string;
  date2Label: string;
  guestsLabel: string;
}

const MODULE_META_MAP: Record<string, ModuleConfigMeta> = {
  HOTEL: {
    code: "HOTEL",
    label: "Hotels",
    route: "/hotels",
    headlineLine1: "Spend your vacation",
    headlineLine2: "with our hotels",
    sectionTitle: "Most Popular",
    field1Label: "Accommodation",
    date1Label: "Check-in",
    date2Label: "Check-Out",
    guestsLabel: "Guests",
  },
  TOUR: {
    code: "TOUR",
    label: "Tours",
    route: "/tours",
    headlineLine1: "Spend your vacation",
    headlineLine2: "with our activites",
    sectionTitle: "Popular Tours",
    field1Label: "Activity / City",
    date1Label: "Tour Date",
    date2Label: "End Date",
    guestsLabel: "Travelers",
  },
  PACKAGE: {
    code: "PACKAGE",
    label: "Packages",
    route: "/packages",
    headlineLine1: "Explore the world",
    headlineLine2: "with our packages",
    sectionTitle: "Most Popular",
    field1Label: "Destination",
    date1Label: "Departure",
    date2Label: "Return",
    guestsLabel: "Guests",
  },
  FLIGHT: {
    code: "FLIGHT",
    label: "Flights",
    route: "/flights",
    headlineLine1: "Fly global routes",
    headlineLine2: "at partner fares",
    sectionTitle: "Popular Routes",
    field1Label: "Destination",
    date1Label: "Departure",
    date2Label: "Return",
    guestsLabel: "Passengers",
  },
  TRANSFER: {
    code: "TRANSFER",
    label: "Transfers",
    route: "/transfers",
    headlineLine1: "Seamless airport",
    headlineLine2: "private transfers",
    sectionTitle: "Top Transfers",
    field1Label: "Airport / Route",
    date1Label: "Pickup Date",
    date2Label: "Return Date",
    guestsLabel: "Passengers",
  },
  CARRENTAL: {
    code: "CARRENTAL",
    label: "Car Rental",
    route: "/car-rental",
    headlineLine1: "Drive every mile",
    headlineLine2: "with flexible fleet",
    sectionTitle: "Featured Fleet",
    field1Label: "Pickup City",
    date1Label: "Pick-up",
    date2Label: "Drop-off",
    guestsLabel: "Drivers",
  },
  CRUISE: {
    code: "CRUISE",
    label: "Cruises",
    route: "/cruises",
    headlineLine1: "Sail signature",
    headlineLine2: "ocean voyages",
    sectionTitle: "Top Cruises",
    field1Label: "Departure Port",
    date1Label: "Sail Date",
    date2Label: "Return Date",
    guestsLabel: "Guests",
  },
  VISA: {
    code: "VISA",
    label: "Visa",
    route: "/visas",
    headlineLine1: "Fast digital",
    headlineLine2: "e-visa assistance",
    sectionTitle: "Express E-Visas",
    field1Label: "Destination Country",
    date1Label: "Travel Date",
    date2Label: "Return Date",
    guestsLabel: "Applicants",
  },
};

const MODULE_FALLBACK_IMAGES: Record<string, string> = {
  HOTEL: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  TOUR: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
  PACKAGE: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
  FLIGHT: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80",
  TRANSFER: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
  CARRENTAL: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
  CRUISE: "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80",
  VISA: "https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=800&q=80",
};

const INITIAL_CARDS: HeroCardItem[] = [
  {
    id: "th-pkg-scotland",
    title: "Trip To Scotland",
    subtitle: "31 people going",
    city: "Edinburgh",
    image: `${ASSETS_BASE}/69706.png`,
    fallbackImage: `${ASSETS_BASE}/69706.png`,
    detailHref: "/packages/th-pkg-scotland",
  },
  {
    id: "th-pkg-egypt",
    title: "Trip To Egypt",
    subtitle: "27 people going",
    city: "Cairo",
    image: `${ASSETS_BASE}/011dc.png`,
    fallbackImage: `${ASSETS_BASE}/011dc.png`,
    detailHref: "/packages/th-pkg-egypt",
  },
  {
    id: "th-pkg-greece",
    title: "Trip To Greece",
    subtitle: "20 people going",
    city: "Santorini",
    image: `${ASSETS_BASE}/911b0.png`,
    fallbackImage: `${ASSETS_BASE}/911b0.png`,
    detailHref: "/packages/th-pkg-greece",
  },
];

function getDateOffsetIso(daysFromNow: number): string {
  const d = new Date(Date.now() + daysFromNow * 86400000);
  return d.toISOString().split("T")[0];
}

function formatDate(value: string) {
  if (!value) return "";
  const parts = value.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return `${day}.${month}.${year}`;
  }
  return value;
}

function normalizeModuleCode(raw: unknown): string {
  if (typeof raw === "string") {
    const upper = raw.toUpperCase().replace(/[^A-Z]/g, "");
    if (upper === "ACTIVITY" || upper === "ACTIVITIES" || upper === "TOURS") return "TOUR";
    if (upper === "HOLIDAY" || upper === "HOLIDAYS" || upper === "PACKAGES") return "PACKAGE";
    if (upper === "HOTELS") return "HOTEL";
    if (upper === "FLIGHTS") return "FLIGHT";
    if (upper === "TRANSFERS") return "TRANSFER";
    if (upper === "VISAS") return "VISA";
    if (upper === "CRUISES") return "CRUISE";
    return MODULE_META_MAP[upper] ? upper : "";
  }
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    return normalizeModuleCode(obj.serviceCode ?? obj.code ?? obj.serviceName ?? obj.name);
  }
  return "";
}

function sanitizeHeaderRoute(href: string): string {
  const clean = href.trim();
  if (!clean) return "/";
  if (clean.startsWith("/")) {
    const known = ["/", "/hotels", "/tours", "/packages", "/flights", "/transfers", "/car-rental", "/cruises", "/visas", "/about", "/contact", "/destinations"];
    if (known.some((k) => clean === k || clean.startsWith(`${k}?`) || clean.startsWith(`${k}/`))) {
      return clean;
    }
    if (clean.includes("about")) return "/about";
    if (clean.includes("contact")) return "/contact";
    if (clean.includes("hotel")) return "/hotels";
    if (clean.includes("tour") || clean.includes("activit")) return "/tours";
    if (clean.includes("package") || clean.includes("holiday")) return "/packages";
    if (clean.includes("flight")) return "/flights";
    if (clean.includes("transfer")) return "/transfers";
    if (clean.includes("visa")) return "/visas";
    return "/packages";
  }
  return "/packages";
}

function getCardImageWithFallback(images: unknown, fallback: string): string {
  if (Array.isArray(images) && typeof images[0] === "string" && images[0].trim()) {
    return images[0].trim();
  }
  if (typeof images === "string" && images.trim()) {
    return images.trim();
  }
  return fallback;
}

export default function TechnoheavenHero() {
  const router = useRouter();
  const { branding, config, remoteConfig, brandKey } = useAppConfig();

  const resolvedBrand = brandKey || "mytravel";

  // Build ordered active module list dynamically from remoteConfig -> branding -> static config
  const activeModules = useMemo<ModuleConfigMeta[]>(() => {
    const rawSources = [
      ...(Array.isArray(remoteConfig?.websiteModules) ? remoteConfig.websiteModules : []),
      ...(Array.isArray(branding.modules) ? branding.modules : []),
      ...(Array.isArray(config.websiteModules) ? config.websiteModules : []),
    ];

    const seen = new Set<string>();
    const resolved: ModuleConfigMeta[] = [];

    for (const entry of rawSources) {
      const code = normalizeModuleCode(entry);
      if (code && MODULE_META_MAP[code] && !seen.has(code)) {
        seen.add(code);
        resolved.push(MODULE_META_MAP[code]);
      }
    }

    if (resolved.length === 0) {
      return ["HOTEL", "TOUR", "PACKAGE", "FLIGHT", "TRANSFER", "VISA"].map(
        (c) => MODULE_META_MAP[c]
      );
    }
    return resolved;
  }, [remoteConfig?.websiteModules, branding.modules, config.websiteModules]);

  // Dynamic header links placed strictly over deep ocean side
  const navLinks = useMemo(() => {
    const remoteLinks = getResolvedNavItems(remoteConfig);
    if (remoteLinks.length > 0) {
      return remoteLinks.slice(0, 4).map((item) => ({
        label: item.label,
        href: sanitizeHeaderRoute(item.href),
      }));
    }
    const moduleLinks = activeModules
      .filter((m) => ["HOTEL", "PACKAGES", "PACKAGE", "TOUR", "FLIGHT"].includes(m.code))
      .slice(0, 3)
      .map((m) => ({ label: m.label, href: m.route }));

    return [
      { label: "Home", href: "/" },
      ...moduleLinks.filter((l) => l.href !== "/").slice(0, 2),
      { label: "About Us", href: "/about" },
    ];
  }, [remoteConfig, activeModules]);

  const [activeModuleCode, setActiveModuleCode] = useState<string>("PACKAGE");
  const [cards, setCards] = useState<HeroCardItem[]>(INITIAL_CARDS);
  const [pageOffset, setPageOffset] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [queryValue, setQueryValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [checkIn, setCheckIn] = useState(() => getDateOffsetIso(7));
  const [checkOut, setCheckOut] = useState(() => getDateOffsetIso(12));
  const [guests, setGuests] = useState("4 adults");
  const [message, setMessage] = useState("");
  const [logoError, setLogoError] = useState(false);

  const searchPanelRef = useRef<HTMLFormElement>(null);
  const checkInInputRef = useRef<HTMLInputElement>(null);
  const checkOutInputRef = useRef<HTMLInputElement>(null);

  // Close destination suggestions popover when clicking outside the search panel
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchPanelRef.current &&
        !searchPanelRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Keep activeModuleCode valid if remote modules load asynchronously
  useEffect(() => {
    if (!activeModules.some((m) => m.code === activeModuleCode) && activeModules[0]) {
      setActiveModuleCode(activeModules[0].code);
    }
  }, [activeModules, activeModuleCode]);

  const activeModuleMeta =
    MODULE_META_MAP[activeModuleCode] || activeModules[0] || MODULE_META_MAP.PACKAGE;

  // Logo URL resolution (only accept actual URLs, not monogram strings like "TH")
  const rawLogo = branding.logoUrl || branding.logo || "";
  const logoSrc =
    typeof rawLogo === "string" && /^(https?:|\/)/i.test(rawLogo.trim())
      ? rawLogo.trim()
      : TECHNO_FALLBACK_LOGO;

  // Fetch dynamic data whenever activeModuleCode or resolvedBrand changes
  useEffect(() => {
    let active = true;

    async function loadModuleItems() {
      let nextCards: HeroCardItem[] = [];
      try {
        switch (activeModuleCode) {
          case "HOTEL": {
            const hotels = await getHotels(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.HOTEL;
            nextCards = hotels.map((h, idx) => ({
              id: h.Id || `hotel-${idx}`,
              title: h.Name,
              subtitle: h.Badge || `${h.City}, ${h.Country} · $${h.PriceFrom}`,
              city: h.City || h.Name,
              image: getCardImageWithFallback(h.Images, fallback),
              fallbackImage: fallback,
              detailHref: `/hotels/${encodeURIComponent(h.Slug || h.Id)}`,
            }));
            break;
          }
          case "TOUR": {
            const tours = await getTours(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.TOUR;
            nextCards = tours.map((t, idx) => ({
              id: t.Id || `tour-${idx}`,
              title: t.Title,
              subtitle: `${t.City} · ${t.Duration}`,
              city: t.City || t.Title,
              image: getCardImageWithFallback(t.Images, fallback),
              fallbackImage: fallback,
              detailHref: `/tours/${encodeURIComponent(t.Slug || t.Id)}`,
            }));
            break;
          }
          case "PACKAGE": {
            const packages = await getPackages(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.PACKAGE;
            nextCards = packages.map((p, idx) => ({
              id: p.Id || `pkg-${idx}`,
              title: p.Title,
              subtitle: p.Badge || p.Duration || `$${p.Price}`,
              city: (Array.isArray(p.Destinations) && p.Destinations[0]) || p.Title,
              image: getCardImageWithFallback(p.Images, fallback),
              fallbackImage: fallback,
              detailHref: `/packages/${encodeURIComponent(p.Slug || p.Id)}`,
            }));
            break;
          }
          case "FLIGHT": {
            const flights = await getFlightOffers(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.FLIGHT;
            nextCards = flights.map((f, idx) => ({
              id: f.Id || `flight-${idx}`,
              title: `${f.OriginCity} → ${f.DestinationCity}`,
              subtitle: `${f.Airline} · $${f.Price}`,
              city: f.DestinationCity || f.OriginCity,
              image: getCardImageWithFallback(f.Image, fallback),
              fallbackImage: fallback,
              detailHref: `/flights?destination=${encodeURIComponent(f.DestinationCity || "")}`,
            }));
            break;
          }
          case "TRANSFER": {
            const transfers = await getTransfers(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.TRANSFER;
            nextCards = transfers.map((tr, idx) => ({
              id: tr.Id || `trf-${idx}`,
              title: tr.Title,
              subtitle: tr.Route || tr.City,
              city: tr.City || tr.Title,
              image: getCardImageWithFallback(tr.Images, fallback),
              fallbackImage: fallback,
              detailHref: `/transfers/${encodeURIComponent(tr.Slug || tr.Id)}`,
            }));
            break;
          }
          case "CARRENTAL": {
            const cars = await getCarRentals(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.CARRENTAL;
            nextCards = cars.map((c, idx) => ({
              id: c.Id || `car-${idx}`,
              title: c.Title,
              subtitle: `${c.City} · $${c.PricePerDay ?? c.DailyPrice ?? 85}/day`,
              city: c.City || c.Title,
              image: getCardImageWithFallback(c.Images, fallback),
              fallbackImage: fallback,
              detailHref: `/car-rental/${encodeURIComponent(c.Slug || c.Id)}`,
            }));
            break;
          }
          case "CRUISE": {
            const cruises = await getCruises(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.CRUISE;
            nextCards = cruises.map((cr, idx) => ({
              id: cr.Id || cr.id || `cruise-${idx}`,
              title: cr.Title || cr.title || "Ocean Voyage",
              subtitle: cr.DeparturePort || cr.Destination || "Luxury Cruise",
              city: cr.DeparturePort || cr.Destination || cr.Title,
              image: getCardImageWithFallback(cr.Images || cr.ImageUrl, fallback),
              fallbackImage: fallback,
              detailHref: `/cruises/${encodeURIComponent(cr.Id || cr.id || "")}`,
            }));
            break;
          }
          case "VISA": {
            const visas = await getVisas(resolvedBrand);
            const fallback = MODULE_FALLBACK_IMAGES.VISA;
            nextCards = visas.map((v, idx) => ({
              id: v.Id || `visa-${idx}`,
              title: v.Title,
              subtitle: `${v.Country} · ${v.SuccessRate}% approval`,
              city: v.Country || v.Title,
              image: getCardImageWithFallback(v.HeroImage, fallback),
              fallbackImage: fallback,
              detailHref: `/visas/${encodeURIComponent(v.Slug || v.Id)}`,
            }));
            break;
          }
          default:
            nextCards = INITIAL_CARDS;
        }
      } catch {
        nextCards = INITIAL_CARDS;
      }

      if (!active) return;
      const finalCards = nextCards.length > 0 ? nextCards : INITIAL_CARDS;
      setCards(finalCards);
      setPageOffset(0);
      setSelectedIndex(0);
      setQueryValue("");
      setShowSuggestions(false);
      setMessage("");
    }

    loadModuleItems();
    return () => {
      active = false;
    };
  }, [activeModuleCode, resolvedBrand]);

  // Visible 3-card window with wrap-around when cycling via the next button
  const visibleCards = useMemo(() => {
    if (cards.length <= 3) return cards;
    const result: HeroCardItem[] = [];
    for (let i = 0; i < 3; i++) {
      result.push(cards[(pageOffset + i) % cards.length]);
    }
    return result;
  }, [cards, pageOffset]);

  // Dynamic searchable suggestions derived from loaded module items
  const suggestionItems = useMemo(() => {
    const items: Array<{ label: string; value: string; tag: string }> = [
      { label: "All Destinations", value: "", tag: "Show all" },
    ];
    const seen = new Set<string>(["all destinations"]);

    cards.forEach((c) => {
      const cityVal = c.city?.trim();
      if (cityVal && !seen.has(cityVal.toLowerCase())) {
        seen.add(cityVal.toLowerCase());
        items.push({ label: cityVal, value: cityVal, tag: "Destination" });
      }
      const titleVal = c.title?.trim();
      if (titleVal && !seen.has(titleVal.toLowerCase())) {
        seen.add(titleVal.toLowerCase());
        items.push({
          label: titleVal,
          value: cityVal || titleVal,
          tag: activeModuleMeta.label,
        });
      }
    });

    const typed = queryValue.trim().toLowerCase();
    if (!typed || typed === "all destinations") return items;

    const filtered = items.filter(
      (item) =>
        item.value === "" ||
        item.label.toLowerCase().includes(typed) ||
        item.value.toLowerCase().includes(typed)
    );
    return filtered.length > 1 ? filtered : items;
  }, [cards, queryValue, activeModuleMeta.label]);

  function openDatePicker(inputRef: RefObject<HTMLInputElement | null>) {
    const el = inputRef.current as (HTMLInputElement & { showPicker?: () => void }) | null;
    if (!el) return;
    try {
      el.showPicker?.();
    } catch {
      el.focus();
    }
  }

  function handleCycleNext() {
    if (cards.length <= 3) {
      const next = (selectedIndex + 1) % cards.length;
      setSelectedIndex(next);
      setQueryValue(cards[next]?.city || "");
      return;
    }
    setPageOffset((prev) => (prev + 1) % cards.length);
  }

  function handleCardClick(card: HeroCardItem, indexInView: number) {
    if (selectedIndex === indexInView) {
      router.push(card.detailHref);
      return;
    }
    setSelectedIndex(indexInView);
    setQueryValue(card.city || card.title);
    setShowSuggestions(false);
    setMessage(`${card.title} selected — click Search or tap card again to open.`);
  }

  function handleCheckInChange(nextDate: string) {
    setCheckIn(nextDate);
    if (nextDate && checkOut && nextDate > checkOut) {
      const bumped = new Date(new Date(nextDate).getTime() + 3 * 86400000)
        .toISOString()
        .split("T")[0];
      setCheckOut(bumped);
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowSuggestions(false);
    const params = new URLSearchParams();
    const trimmed = queryValue.trim();
    if (trimmed && trimmed.toLowerCase() !== "all destinations") {
      params.set("destination", trimmed);
    }
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);

    const qs = params.toString();
    const targetUrl = `${activeModuleMeta.route}${qs ? `?${qs}` : ""}`;
    setMessage(
      `Searching ${activeModuleMeta.label}: ${trimmed || "All Destinations"} (${guests})...`
    );
    router.push(targetUrl);
  }

  return (
    <div className="travel-page" data-node-id="2:3" data-brand="technoheaven">
      <div className="page-photo" aria-hidden="true" />

      <section className="travel-hero" aria-label="Technoheaven Travel Booking">
        <div className="sand-layer" aria-hidden="true" />
        <div className="ocean-layer" aria-hidden="true" />
        <div className="wave-layer" aria-hidden="true">
          <svg
            className="wave-svg"
            viewBox="0 0 220 900"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="thWaveOuter" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b2dfd6" stopOpacity="0.82" />
                <stop offset="52%" stopColor="#94d0c6" stopOpacity="0.68" />
                <stop offset="100%" stopColor="#72c4bd" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="thWaveInner" x1="15%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d8f2ec" stopOpacity="0.58" />
                <stop offset="55%" stopColor="#b4e2da" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#72c4bd" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 42,0 C 14,210 18,410 52,610 C 76,745 34,830 48,900 L 220,900 L 220,0 Z"
              fill="url(#thWaveOuter)"
            />
            <path
              d="M 42,0 C 14,210 18,410 52,610 C 76,745 34,830 48,900"
              fill="none"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="2.5"
            />
            <path
              d="M 86,0 C 118,200 112,380 78,570 C 56,705 98,815 92,900 L 210,900 L 210,0 Z"
              fill="url(#thWaveInner)"
            />
            <path
              d="M 86,0 C 118,200 112,380 78,570 C 56,705 98,815 92,900"
              fill="none"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Dynamic Technoheaven Brand Logo */}
        <Link className="brand" href="/" aria-label={`${branding.name || "Technoheaven"} Home`}>
          {!logoError ? (
            <img
              src={logoSrc}
              alt={`${branding.name || "Technoheaven"} Logo`}
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="brand-fallback">
              <span className="brand-fallback-mark">TH</span>
              <span>{branding.name || "Technoheaven"}</span>
            </span>
          )}
        </Link>

        {/* Dynamic Navigation positioned over deep ocean water */}
        <nav className="main-nav" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              className={item.href === "/" ? "is-active" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <Link className="explore-link" href={activeModuleMeta.route}>
            Explore
          </Link>
        </nav>

        {/* Dynamic Service Module Selector + Hero Title */}
        <div className="hero-copy" id="home">
          <div className="eyebrow" role="tablist" aria-label="Service Modules">
            {activeModules.map((mod, idx) => (
              <span key={mod.code} className="eyebrow-item">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeModuleCode === mod.code}
                  className={`eyebrow-tab${activeModuleCode === mod.code ? " is-active" : ""}`}
                  onClick={() => setActiveModuleCode(mod.code)}
                >
                  {mod.label}
                </button>
                {idx < activeModules.length - 1 && <i aria-hidden="true" />}
              </span>
            ))}
          </div>
          <h1>
            {activeModuleMeta.headlineLine1}
            <br />
            {activeModuleMeta.headlineLine2}
          </h1>
        </div>

        {/* Dynamic Most Popular Carousel */}
        <section className="popular" id="popular" aria-labelledby="popular-title">
          <div className="popular-heading">
            <h2 id="popular-title">{activeModuleMeta.sectionTitle}</h2>
            <button
              type="button"
              onClick={handleCycleNext}
              aria-label="Show next popular items"
            >
              <img src={`${ASSETS_BASE}/617b2.svg`} alt="" />
            </button>
          </div>
          <div className="destination-list">
            {visibleCards.map((card, index) => {
              const isSelected = selectedIndex === index;
              return (
                <button
                  key={`${card.id}-${index}`}
                  className={`destination-card${isSelected ? " destination-card--selected" : ""}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleCardClick(card, index)}
                >
                  <span className="destination-photo">
                    <img
                      src={card.image}
                      alt={card.title}
                      onError={(e) => {
                        e.currentTarget.src = card.fallbackImage;
                      }}
                    />
                  </span>
                  <span className="destination-copy">
                    <span className="destination-name">{card.title}</span>
                    <span className="traveler-count">
                      <img src={`${ASSETS_BASE}/49dba.svg`} alt="" />
                      {card.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Dynamic Module Search Panel */}
        <form ref={searchPanelRef} className="search-panel" onSubmit={submitSearch}>
          {showSuggestions && suggestionItems.length > 0 && (
            <div
              className="search-suggestions"
              role="listbox"
              aria-label={`${activeModuleMeta.field1Label} suggestions`}
            >
              {suggestionItems.map((item) => {
                const isSelected =
                  (item.value === "" && !queryValue.trim()) ||
                  (item.value !== "" &&
                    queryValue.trim().toLowerCase() === item.value.toLowerCase());
                return (
                  <button
                    key={`${item.label}-${item.tag}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`search-suggestion-item${isSelected ? " is-selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setQueryValue(item.value);
                      setShowSuggestions(false);
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="search-suggestion-tag">{item.tag}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="search-glass" aria-hidden="true" />
          <div className="search-fields">
            <label className="search-field search-field--accommodation">
              <img src={`${ASSETS_BASE}/01d13.svg`} alt="" />
              <span className="field-copy">
                <span className="field-label">{activeModuleMeta.field1Label}</span>
                <input
                  type="text"
                  value={queryValue}
                  placeholder="All Destinations"
                  autoComplete="off"
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(event) => {
                    setQueryValue(event.target.value);
                    setShowSuggestions(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setShowSuggestions(false);
                  }}
                  aria-label={activeModuleMeta.field1Label}
                />
              </span>
              <button
                type="button"
                className="search-dropdown-toggle"
                onClick={(e) => {
                  e.preventDefault();
                  setShowSuggestions((prev) => !prev);
                }}
                aria-label="Toggle destination suggestions"
                aria-expanded={showSuggestions}
              >
                <img className="dropdown-icon" src={`${ASSETS_BASE}/f1b17.svg`} alt="" />
              </button>
            </label>

            <label
              className="search-field"
              onClick={() => openDatePicker(checkInInputRef)}
            >
              <img src={`${ASSETS_BASE}/30684.svg`} alt="" />
              <span className="field-copy">
                <span className="field-label">{activeModuleMeta.date1Label}</span>
                <span className="date-display">{formatDate(checkIn)}</span>
                <input
                  ref={checkInInputRef}
                  className="date-control"
                  type="date"
                  value={checkIn}
                  onChange={(event) => handleCheckInChange(event.target.value)}
                  aria-label={activeModuleMeta.date1Label}
                />
              </span>
            </label>

            <label
              className="search-field"
              onClick={() => openDatePicker(checkOutInputRef)}
            >
              <img src={`${ASSETS_BASE}/30684.svg`} alt="" />
              <span className="field-copy">
                <span className="field-label">{activeModuleMeta.date2Label}</span>
                <span className="date-display">{formatDate(checkOut)}</span>
                <input
                  ref={checkOutInputRef}
                  className="date-control"
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onChange={(event) => setCheckOut(event.target.value)}
                  aria-label={activeModuleMeta.date2Label}
                />
              </span>
            </label>

            <label className="search-field search-field--guests">
              <img src={`${ASSETS_BASE}/30a6e.svg`} alt="" />
              <span className="field-copy">
                <span className="field-label">{activeModuleMeta.guestsLabel}</span>
                <select
                  value={guests}
                  onChange={(event) => setGuests(event.target.value)}
                  aria-label={activeModuleMeta.guestsLabel}
                >
                  <option>1 adult</option>
                  <option>2 adults</option>
                  <option>3 adults</option>
                  <option>4 adults</option>
                  <option>5 adults</option>
                  <option>6 adults</option>
                </select>
              </span>
              <span className="guest-arrow">
                <img src={`${ASSETS_BASE}/e950c.svg`} alt="" />
              </span>
            </label>
          </div>
          <button className="search-button" type="submit">
            Search
          </button>
          <p className="search-message" role="status" aria-live="polite">
            {message}
          </p>
        </form>
      </section>
    </div>
  );
}
