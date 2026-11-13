import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { Image, type ImageSource } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Svg, { Defs, LinearGradient, Stop, Path } from "react-native-svg";
import { useToast } from "@/components/ui/Toast";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useResponsive } from "@/hooks/useResponsive";
import BrandLogo from "@/components/BrandLogo";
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

interface DestinationCardItem {
  id: string;
  name: string;
  city: string;
  subtitle: string;
  image: ImageSource;
  detailRoute: string;
}

interface MobileModuleMeta {
  code: string;
  label: string;
  route: string;
  headline: string;
  sectionTitle: string;
  field1Label: string;
  date1Label: string;
  date2Label: string;
  guestsLabel: string;
}

const MODULE_META_MAP: Record<string, MobileModuleMeta> = {
  HOTEL: {
    code: "HOTEL",
    label: "Hotels",
    route: "/hotels",
    headline: "Spend your vacation\nwith our hotels",
    sectionTitle: "MOST POPULAR",
    field1Label: "ACCOMMODATION",
    date1Label: "CHECK-IN",
    date2Label: "CHECK-OUT",
    guestsLabel: "GUESTS",
  },
  TOUR: {
    code: "TOUR",
    label: "Tours",
    route: "/tours",
    headline: "Spend your vacation\nwith our activities",
    sectionTitle: "POPULAR TOURS",
    field1Label: "ACTIVITY / CITY",
    date1Label: "TOUR DATE",
    date2Label: "END DATE",
    guestsLabel: "TRAVELERS",
  },
  PACKAGE: {
    code: "PACKAGE",
    label: "Packages",
    route: "/packages",
    headline: "Explore the world\nwith our packages",
    sectionTitle: "MOST POPULAR",
    field1Label: "DESTINATION",
    date1Label: "DEPARTURE",
    date2Label: "RETURN",
    guestsLabel: "GUESTS",
  },
  FLIGHT: {
    code: "FLIGHT",
    label: "Flights",
    route: "/flights",
    headline: "Fly global routes\nat partner fares",
    sectionTitle: "POPULAR ROUTES",
    field1Label: "DESTINATION",
    date1Label: "DEPART",
    date2Label: "RETURN",
    guestsLabel: "PASSENGERS",
  },
  TRANSFER: {
    code: "TRANSFER",
    label: "Transfers",
    route: "/transfers",
    headline: "Seamless airport\nprivate transfers",
    sectionTitle: "TOP TRANSFERS",
    field1Label: "AIRPORT / ROUTE",
    date1Label: "PICKUP DATE",
    date2Label: "RETURN DATE",
    guestsLabel: "PASSENGERS",
  },
  CARRENTAL: {
    code: "CARRENTAL",
    label: "Car Rental",
    route: "/car-rental",
    headline: "Drive every mile\nwith flexible fleet",
    sectionTitle: "FEATURED FLEET",
    field1Label: "PICKUP CITY",
    date1Label: "PICK-UP",
    date2Label: "DROP-OFF",
    guestsLabel: "DRIVERS",
  },
  CRUISE: {
    code: "CRUISE",
    label: "Cruises",
    route: "/cruises",
    headline: "Sail signature\nocean voyages",
    sectionTitle: "TOP CRUISES",
    field1Label: "DEPARTURE PORT",
    date1Label: "SAIL DATE",
    date2Label: "RETURN DATE",
    guestsLabel: "GUESTS",
  },
  VISA: {
    code: "VISA",
    label: "Visa",
    route: "/visas",
    headline: "Fast digital\ne-visa assistance",
    sectionTitle: "EXPRESS E-VISAS",
    field1Label: "COUNTRY",
    date1Label: "TRAVEL DATE",
    date2Label: "RETURN DATE",
    guestsLabel: "APPLICANTS",
  },
};

const INITIAL_DESTINATIONS: DestinationCardItem[] = [
  {
    id: "th-pkg-scotland",
    name: "Trip To Scotland",
    city: "Edinburgh",
    subtitle: "31 people going",
    image: require("@/assets/technoheaven/69706.png"),
    detailRoute: "/packages/th-pkg-scotland",
  },
  {
    id: "th-pkg-egypt",
    name: "Trip To Egypt",
    city: "Cairo",
    subtitle: "27 people going",
    image: require("@/assets/technoheaven/011dc.png"),
    detailRoute: "/packages/th-pkg-egypt",
  },
  {
    id: "th-pkg-greece",
    name: "Trip To Greece",
    city: "Santorini",
    subtitle: "20 people going",
    image: require("@/assets/technoheaven/911b0.png"),
    detailRoute: "/packages/th-pkg-greece",
  },
];

const GUEST_OPTIONS = ["1 adult", "2 adults", "3 adults", "4 adults", "5 adults", "6 adults"];

function formatMobileDate(daysFromNow: number): string {
  const d = new Date(Date.now() + daysFromNow * 86400000);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function getIsoDateOffset(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 86400000).toISOString().split("T")[0];
}

function daysBetweenIso(targetIso: string): number {
  const todayIso = new Date().toISOString().split("T")[0];
  const diffMs = new Date(targetIso).getTime() - new Date(todayIso).getTime();
  return Math.max(0, Math.round(diffMs / 86400000));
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

function toImageSource(images: unknown, fallback: ImageSource): ImageSource {
  if (Array.isArray(images) && typeof images[0] === "string" && images[0].trim()) {
    return { uri: images[0].trim() };
  }
  if (typeof images === "string" && images.trim()) {
    return { uri: images.trim() };
  }
  return fallback;
}

export default function TechnoheavenMobileHero() {
  const router = useRouter();
  const { width, height, isSmallPhone, isFoldable, isTablet, isDesktop, isWide } = useResponsive();
  const { showToast } = useToast();
  const { branding, config, remoteConfig, brandKey } = useBrandConfig();

  const resolvedBrand = brandKey || "mytravel";
  const isDesktopLayout = width >= 960;
  const isTabletLayout = width >= 680;
  const heroMaxWidth = isDesktop ? Math.min(width - 48, 1220) : isTablet || isFoldable ? width - 32 : width - (isSmallPhone ? 12 : 20);
  const sidePad = isDesktop ? 44 : isTablet ? 28 : isSmallPhone ? 12 : 16;
  const phoneCardWidth = Math.max(122, Math.min(168, Math.floor((heroMaxWidth - sidePad * 2 - 14) / 2.25)));

  const activeModules = useMemo<MobileModuleMeta[]>(() => {
    const rawSources = [
      ...(Array.isArray(remoteConfig?.websiteModules) ? (remoteConfig.websiteModules as unknown[]) : []),
      ...(Array.isArray(branding.modules) ? branding.modules : []),
      ...(Array.isArray(config.websiteModules) ? config.websiteModules : []),
    ];

    const seen = new Set<string>();
    const list: MobileModuleMeta[] = [];
    for (const item of rawSources) {
      const code = normalizeModuleCode(item);
      if (code && MODULE_META_MAP[code] && !seen.has(code)) {
        seen.add(code);
        list.push(MODULE_META_MAP[code]);
      }
    }

    if (list.length === 0) {
      return ["HOTEL", "TOUR", "PACKAGE", "FLIGHT", "TRANSFER", "VISA"].map(
        (c) => MODULE_META_MAP[c]
      );
    }
    return list;
  }, [remoteConfig?.websiteModules, branding.modules, config.websiteModules]);

  const [activeModuleCode, setActiveModuleCode] = useState<string>("PACKAGE");
  const [cards, setCards] = useState<DestinationCardItem[]>(INITIAL_DESTINATIONS);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedQuery, setSelectedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [checkInOffset, setCheckInOffset] = useState(7);
  const [checkOutOffset, setCheckOutOffset] = useState(12);
  const [guests, setGuests] = useState("4 adults");
  const [searchFeedback, setSearchFeedback] = useState("");

  useEffect(() => {
    if (!activeModules.some((m) => m.code === activeModuleCode) && activeModules[0]) {
      setActiveModuleCode(activeModules[0].code);
    }
  }, [activeModules, activeModuleCode]);

  const activeModuleMeta =
    MODULE_META_MAP[activeModuleCode] || activeModules[0] || MODULE_META_MAP.PACKAGE;

  // Dynamically load module data whenever module or brand changes
  useEffect(() => {
    let mounted = true;

    async function loadModuleData() {
      let mapped: DestinationCardItem[] = [];
      try {
        switch (activeModuleCode) {
          case "HOTEL": {
            const hotels = await getHotels(resolvedBrand);
            mapped = hotels.map((h, i) => ({
              id: h.Id || `hotel-${i}`,
              name: h.Name,
              city: h.City || h.Name,
              subtitle: h.Badge || `${h.City} · $${h.PriceFrom}`,
              image:
                h.Id.includes("scotland")
                  ? require("@/assets/technoheaven/69706.png")
                  : toImageSource(h.Images, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/hotels/${encodeURIComponent(h.Slug || h.Id)}`,
            }));
            break;
          }
          case "TOUR": {
            const tours = await getTours(resolvedBrand);
            mapped = tours.map((t, i) => ({
              id: t.Id || `tour-${i}`,
              name: t.Title,
              city: t.City || t.Title,
              subtitle: `${t.City} · ${t.Duration}`,
              image: toImageSource(t.Images, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/tours/${encodeURIComponent(t.Slug || t.Id)}`,
            }));
            break;
          }
          case "PACKAGE": {
            const packages = await getPackages(resolvedBrand);
            mapped = packages.map((p, i) => ({
              id: p.Id || `pkg-${i}`,
              name: p.Title,
              city: (Array.isArray(p.Destinations) && p.Destinations[0]) || p.Title,
              subtitle: p.Badge || p.Duration || `$${p.Price}`,
              image:
                p.Id.includes("scotland")
                  ? require("@/assets/technoheaven/69706.png")
                  : toImageSource(p.Images, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/packages/${encodeURIComponent(p.Slug || p.Id)}`,
            }));
            break;
          }
          case "FLIGHT": {
            const flights = await getFlightOffers(resolvedBrand);
            mapped = flights.map((f, i) => ({
              id: f.Id || `flight-${i}`,
              name: `${f.OriginCity} → ${f.DestinationCity}`,
              city: f.DestinationCity || f.OriginCity,
              subtitle: `${f.Airline} · $${f.Price}`,
              image: toImageSource(f.Image, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/flights`,
            }));
            break;
          }
          case "TRANSFER": {
            const transfers = await getTransfers(resolvedBrand);
            mapped = transfers.map((tr, i) => ({
              id: tr.Id || `trf-${i}`,
              name: tr.Title,
              city: tr.City || tr.Title,
              subtitle: tr.Route || tr.City,
              image: toImageSource(tr.Images, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/transfers/${encodeURIComponent(tr.Slug || tr.Id)}`,
            }));
            break;
          }
          case "CARRENTAL": {
            const cars = await getCarRentals(resolvedBrand);
            mapped = cars.map((c, i) => ({
              id: c.Id || `car-${i}`,
              name: c.Title,
              city: c.City || c.Title,
              subtitle: `${c.City} · $${c.PricePerDay ?? c.DailyPrice ?? 85}/day`,
              image: toImageSource(c.Images, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/car-rental/${encodeURIComponent(c.Slug || c.Id)}`,
            }));
            break;
          }
          case "CRUISE": {
            const cruises = await getCruises(resolvedBrand);
            mapped = cruises.map((cr, i) => ({
              id: cr.Id || cr.id || `cruise-${i}`,
              name: cr.Title || cr.title || "Ocean Voyage",
              city: cr.DeparturePort || cr.Destination || cr.Title,
              subtitle: cr.DeparturePort || cr.Destination || "Luxury Cruise",
              image: toImageSource(cr.Images || cr.ImageUrl, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/cruises/${encodeURIComponent(cr.Id || cr.id || "")}`,
            }));
            break;
          }
          case "VISA": {
            const visas = await getVisas(resolvedBrand);
            mapped = visas.map((v, i) => ({
              id: v.Id || `visa-${i}`,
              name: v.Title,
              city: v.Country || v.Title,
              subtitle: `${v.Country} · ${v.SuccessRate}% rate`,
              image: toImageSource(v.HeroImage, INITIAL_DESTINATIONS[i % INITIAL_DESTINATIONS.length].image),
              detailRoute: `/visas/${encodeURIComponent(v.Slug || v.Id)}`,
            }));
            break;
          }
          default:
            mapped = INITIAL_DESTINATIONS;
        }
      } catch {
        mapped = INITIAL_DESTINATIONS;
      }

      if (!mounted) return;
      const finalCards = mapped.length > 0 ? mapped : INITIAL_DESTINATIONS;
      setCards(finalCards);
      setSelectedIdx(0);
      setSelectedQuery("");
      setShowSuggestions(false);
      setSearchFeedback("");
    }

    loadModuleData();
    return () => {
      mounted = false;
    };
  }, [activeModuleCode, resolvedBrand]);

  const queryOptions = useMemo(() => {
    const items: Array<{ label: string; value: string }> = [
      { label: "All Destinations", value: "" },
    ];
    const seen = new Set<string>(["all destinations"]);
    cards.forEach((c) => {
      const city = c.city?.trim();
      if (city && !seen.has(city.toLowerCase())) {
        seen.add(city.toLowerCase());
        items.push({ label: city, value: city });
      }
      const name = c.name?.trim();
      if (name && !seen.has(name.toLowerCase())) {
        seen.add(name.toLowerCase());
        items.push({ label: name, value: city || name });
      }
    });
    const q = selectedQuery.trim().toLowerCase();
    if (!q || q === "all destinations") return items;
    const filtered = items.filter(
      (item) =>
        item.value === "" ||
        item.label.toLowerCase().includes(q) ||
        item.value.toLowerCase().includes(q)
    );
    return filtered.length > 1 ? filtered : items;
  }, [cards, selectedQuery]);

  const cycleDestination = () => {
    const next = (selectedIdx + 1) % cards.length;
    setSelectedIdx(next);
    setSelectedQuery(cards[next]?.city || "");
  };

  const handleCardPress = (card: DestinationCardItem, idx: number) => {
    if (selectedIdx === idx) {
      router.push(card.detailRoute as never);
      return;
    }
    setSelectedIdx(idx);
    setSelectedQuery(card.city || card.name);
    setShowSuggestions(false);
    setSearchFeedback(`${card.name} selected — tap again to open details`);
  };

  const handleSearch = () => {
    setShowSuggestions(false);
    const trimmed = selectedQuery.trim();
    const isAll = !trimmed || trimmed.toLowerCase() === "all destinations";
    const qs = new URLSearchParams();
    if (!isAll) qs.set("destination", trimmed);
    qs.set("checkIn", getIsoDateOffset(checkInOffset));
    qs.set("checkOut", getIsoDateOffset(checkOutOffset));
    qs.set("guests", guests);
    const querySuffix = `?${qs.toString()}`;
    const msg = `Searching ${activeModuleMeta.label}: ${
      isAll ? "All Destinations" : trimmed
    } (${guests})`;
    setSearchFeedback(msg);
    showToast(`✓ ${msg}`, "success");
    router.push(`${activeModuleMeta.route}${querySuffix}` as never);
  };

  const handleCheckInDatePick = (iso: string) => {
    if (!iso) return;
    const nextOffset = Math.max(0, daysBetweenIso(iso));
    setCheckInOffset(nextOffset);
    if (checkOutOffset <= nextOffset) {
      setCheckOutOffset(nextOffset + 3);
    }
  };

  const handleCheckOutDatePick = (iso: string) => {
    if (!iso) return;
    const nextOffset = Math.max(checkInOffset + 1, daysBetweenIso(iso));
    setCheckOutOffset(nextOffset);
  };

  const visibleCards = useMemo(() => {
    if (cards.length <= 3) return cards;
    return [0, 1, 2].map((i) => cards[(selectedIdx + i) % cards.length]);
  }, [cards, selectedIdx]);

  const topNavLinks = [
    { label: "Home", route: "/" },
    { label: "About Us", route: "/about" },
    { label: "Hotels", route: "/hotels" },
    { label: "Packages", route: "/packages" },
  ];

  return (
    <View
      style={[
        styles.outerWrapper,
        isDesktopLayout && {
          minHeight: Math.max(height - 90, 620),
          justifyContent: "center",
          paddingVertical: 24,
        },
      ]}
    >
      {/* Ambient background photo with mint tint */}
      <Image
        source={require("@/assets/technoheaven/db089.png")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={300}
      />
      <View style={styles.mintOverlay} />

      {/* Main Tropical Hero Container */}
      <View
        style={[
          styles.heroCard,
          {
            width: heroMaxWidth,
            borderRadius: isSmallPhone ? 18 : isDesktop ? 28 : 24,
            minHeight: isDesktopLayout ? Math.min(Math.max(height - 140, 560), 740) : undefined,
            justifyContent: isDesktopLayout ? "space-between" : undefined,
          },
        ]}
      >
        {/* Sand & Ocean Background Layers */}
        <View style={styles.sandLayer}>
          <Image
            source={require("@/assets/technoheaven/eee73.png")}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <Image
            source={require("@/assets/technoheaven/sandals.png")}
            style={[
              styles.sandalsDecor,
              {
                left: isDesktopLayout ? "27%" : isTabletLayout ? "30%" : "43%",
                width: isSmallPhone ? 46 : isDesktopLayout ? 82 : 56,
                height: isSmallPhone ? 42 : isDesktopLayout ? 72 : 50,
              },
            ]}
            contentFit="contain"
          />
        </View>
        <View
          style={[
            styles.oceanLayer,
            { width: isDesktopLayout ? "58%" : isTabletLayout ? "56%" : "52%" },
          ]}
        >
          <Image
            source={require("@/assets/technoheaven/db089.png")}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
          />
          <View style={styles.oceanGradient} />
        </View>

        {/* Curved S-Wave Coastal Shoreline (replaces flat ribbon rectangle) */}
        <View
          pointerEvents="none"
          style={[
            styles.waveOverlay,
            {
              left: isDesktopLayout ? "35%" : isTabletLayout ? "36%" : "38%",
              width: isDesktopLayout ? "17%" : "18%",
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 210 900" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="thMobWaveOuter" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor="#bce7de" stopOpacity="0.62" />
                <Stop offset="55%" stopColor="#9cdcd3" stopOpacity="0.46" />
                <Stop offset="100%" stopColor="#5ed1cb" stopOpacity="0.26" />
              </LinearGradient>
              <LinearGradient id="thMobWaveInner" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0%" stopColor="#89ddd3" stopOpacity="0.54" />
                <Stop offset="100%" stopColor="#3ec7c4" stopOpacity="0.22" />
              </LinearGradient>
            </Defs>
            <Path
              d="M 42,0 C 14,210 18,410 52,610 C 76,745 34,830 48,900 L 210,900 L 210,0 Z"
              fill="url(#thMobWaveOuter)"
            />
            <Path
              d="M 42,0 C 14,210 18,410 52,610 C 76,745 34,830 48,900"
              fill="none"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="2.5"
            />
            <Path
              d="M 86,0 C 118,200 112,380 78,570 C 56,705 98,815 92,900 L 210,900 L 210,0 Z"
              fill="url(#thMobWaveInner)"
            />
          </Svg>
        </View>

        {/* Top Header Row: Official Technoheaven Logo + Web/Mobile Responsive Nav */}
        <View style={[styles.topRow, { paddingHorizontal: sidePad, paddingTop: isDesktop ? 24 : 16 }]}>
          <Pressable style={styles.brandBox} onPress={() => router.push("/" as never)}>
            <BrandLogo
              logoUrl={branding.logoUrl}
              brandName={branding.name || "Technoheaven"}
              brandKey="mytravel"
              width={isSmallPhone ? 104 : isWide ? 144 : 124}
              height={isSmallPhone ? 24 : isWide ? 32 : 28}
              showTextFallback={false}
            />
          </Pressable>

          <View style={[styles.topNavGroup, isSmallPhone && { gap: 6 }]}>
            {isWide ? (
              topNavLinks.map((item) => (
                <Pressable
                  key={item.route}
                  onPress={() => router.push(item.route as never)}
                  style={styles.topNavLinkBtn}
                >
                  <Text
                    style={[
                      styles.topNavLinkText,
                      item.route === "/" && styles.topNavLinkActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))
            ) : (
              <Pressable
                onPress={() => router.push("/about" as never)}
                style={styles.topNavLinkBtn}
              >
                <Text style={styles.topNavLinkText}>About</Text>
              </Pressable>
            )}
            <Pressable
              style={[styles.explorePill, isSmallPhone && { paddingHorizontal: 12, paddingVertical: 6 }]}
              onPress={() => router.push(activeModuleMeta.route as never)}
            >
              <Text style={[styles.explorePillText, isSmallPhone && { fontSize: 12 }]}>Explore</Text>
            </Pressable>
          </View>
        </View>

        {/* Dynamic Service Modules Strip & Hero Heading */}
        <View style={[styles.heroTextSection, { paddingHorizontal: sidePad, marginTop: isDesktop ? 28 : 18 }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.eyebrowRow}
          >
            {activeModules.map((mod, idx) => {
              const isActive = mod.code === activeModuleCode;
              return (
                <React.Fragment key={mod.code}>
                  <Pressable
                    onPress={() => setActiveModuleCode(mod.code)}
                    style={[styles.eyebrowPill, isActive && styles.eyebrowPillActive]}
                  >
                    <Text
                      style={[
                        styles.eyebrowText,
                        isSmallPhone && { fontSize: 10 },
                        isWide && { fontSize: 12.5 },
                        isActive && styles.eyebrowTextActive,
                      ]}
                    >
                      {mod.label.toUpperCase()}
                    </Text>
                  </Pressable>
                  {idx < activeModules.length - 1 && <View style={styles.eyebrowDivider} />}
                </React.Fragment>
              );
            })}
          </ScrollView>

          <Text
            style={[
              styles.heroHeading,
              {
                fontSize: isDesktop ? 40 : isTablet ? 32 : isFoldable ? 28 : isSmallPhone ? 21 : 24,
                lineHeight: isDesktop ? 48 : isTablet ? 39 : isFoldable ? 34 : isSmallPhone ? 26 : 30,
              },
            ]}
          >
            {activeModuleMeta.headline}
          </Text>
        </View>

        {/* Dynamic Most Popular Carousel */}
        <View style={[styles.popularSection, { paddingLeft: sidePad, marginTop: isDesktop ? 24 : 18 }]}>
          <View
            style={[
              styles.popularHeader,
              {
                paddingRight: sidePad,
                maxWidth: isDesktopLayout ? Math.round(heroMaxWidth * 0.52) : undefined,
              },
            ]}
          >
            <Text style={[styles.popularTitle, isWide && { fontSize: 16 }]}>
              {activeModuleMeta.sectionTitle}
            </Text>
            <Pressable
              style={styles.cycleBtn}
              onPress={cycleDestination}
              accessibilityLabel="Show next destination"
            >
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          {isTabletLayout ? (
            <View
              style={[
                styles.destGridRow,
                {
                  paddingRight: sidePad,
                  maxWidth: isDesktopLayout ? Math.round(heroMaxWidth * 0.56) : undefined,
                },
              ]}
            >
              {visibleCards.map((dest, idx) => {
                const realIdx = cards.findIndex((c) => c.id === dest.id);
                const isSelected = realIdx === selectedIdx;
                return (
                  <Pressable
                    key={`${dest.id}-${idx}`}
                    style={[styles.destCardWide, isSelected && styles.destCardSelected]}
                    onPress={() => handleCardPress(dest, realIdx >= 0 ? realIdx : idx)}
                  >
                    <View style={[styles.destPhotoWrapper, { height: isDesktopLayout ? 112 : 100 }]}>
                      <Image
                        source={dest.image}
                        style={styles.destPhoto}
                        contentFit="cover"
                        transition={200}
                      />
                    </View>
                    <View style={styles.destCopy}>
                      <Text style={styles.destName} numberOfLines={1}>
                        {dest.name}
                      </Text>
                      <View style={styles.travelerRow}>
                        <Ionicons name="people" size={12} color="#00aacf" />
                        <Text style={styles.travelerCount} numberOfLines={1}>
                          {dest.subtitle}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.destList, { paddingRight: sidePad }]}
            >
              {cards.map((dest, idx) => {
                const isSelected = selectedIdx === idx;
                return (
                  <Pressable
                    key={`${dest.id}-${idx}`}
                    style={[
                      styles.destCard,
                      { width: phoneCardWidth },
                      isSelected && styles.destCardSelected,
                    ]}
                    onPress={() => handleCardPress(dest, idx)}
                  >
                    <View style={[styles.destPhotoWrapper, { height: isSmallPhone ? 84 : 96 }]}>
                      <Image
                        source={dest.image}
                        style={styles.destPhoto}
                        contentFit="cover"
                        transition={200}
                      />
                    </View>
                    <View style={styles.destCopy}>
                      <Text style={styles.destName} numberOfLines={1}>
                        {dest.name}
                      </Text>
                      <View style={styles.travelerRow}>
                        <Ionicons name="people" size={12} color="#00aacf" />
                        <Text style={styles.travelerCount} numberOfLines={1}>
                          {dest.subtitle}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Dynamic Search Panel Container (Horizontal bar on Desktop Web >= 960px, Stacked on Phones/Tablets) */}
        <View
          style={[
            styles.searchPanel,
            {
              marginHorizontal: sidePad,
              marginTop: isDesktop ? 28 : 20,
              overflow: "visible",
            },
            isDesktopLayout && styles.searchPanelDesktop,
          ]}
        >
          {/* Floating Upward Suggestions for Desktop Row */}
          {isDesktopLayout && showSuggestions && queryOptions.length > 0 && (
            <View style={styles.suggestionsDesktopBox}>
              {queryOptions.map((opt) => {
                const isActive =
                  (opt.value === "" && !selectedQuery.trim()) ||
                  (opt.value !== "" &&
                    selectedQuery.trim().toLowerCase() === opt.value.toLowerCase());
                return (
                  <Pressable
                    key={`desk-${opt.label}`}
                    onPress={() => {
                      setSelectedQuery(opt.value);
                      setShowSuggestions(false);
                    }}
                    style={[
                      styles.suggestionDesktopRow,
                      isActive && styles.suggestionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.suggestionChipText,
                        isActive && styles.suggestionChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={isDesktopLayout ? styles.searchDesktopRowWrap : undefined}>
            <View
              style={[
                styles.searchFieldsContainer,
                isDesktopLayout && styles.searchFieldsContainerDesktop,
              ]}
            >
              {/* 1. Dynamic Searchable Destination / Property Input */}
              <View
                style={[
                  styles.searchFieldItem,
                  isDesktopLayout && styles.searchFieldDesktopDest,
                ]}
              >
                <Ionicons name="business" size={18} color="#00aacf" style={styles.fieldIcon} />
                <View style={styles.fieldTextCol}>
                  <Text style={styles.fieldLabel}>{activeModuleMeta.field1Label}</Text>
                  <TextInput
                    style={styles.fieldInput}
                    value={selectedQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChangeText={(txt) => {
                      setSelectedQuery(txt);
                      setShowSuggestions(true);
                    }}
                    placeholder="All Destinations"
                    placeholderTextColor="#64748b"
                    returnKeyType="search"
                    onSubmitEditing={handleSearch}
                  />
                </View>
                <Pressable
                  onPress={() => setShowSuggestions((prev) => !prev)}
                  hitSlop={8}
                  accessibilityLabel="Toggle destination suggestions"
                >
                  <Ionicons
                    name={showSuggestions ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#64748b"
                  />
                </Pressable>
              </View>

              {!isDesktopLayout && showSuggestions && queryOptions.length > 0 && (
                <ScrollView
                  horizontal
                  keyboardShouldPersistTaps="handled"
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.suggestionRow}
                >
                  {queryOptions.map((opt) => {
                    const isActive =
                      (opt.value === "" && !selectedQuery.trim()) ||
                      (opt.value !== "" &&
                        selectedQuery.trim().toLowerCase() === opt.value.toLowerCase());
                    return (
                      <Pressable
                        key={opt.label}
                        onPress={() => {
                          setSelectedQuery(opt.value);
                          setShowSuggestions(false);
                        }}
                        style={[
                          styles.suggestionChip,
                          isActive && styles.suggestionChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.suggestionChipText,
                            isActive && styles.suggestionChipTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}

              {/* 2. Check-In & Check-Out Dynamic Pickers / Steppers */}
              <View style={[styles.datesRow, isDesktopLayout && styles.datesRowDesktop]}>
                <View
                  style={[
                    styles.searchFieldItem,
                    isDesktopLayout
                      ? styles.searchFieldDesktopDate
                      : { flex: 1, borderTopWidth: 1, borderColor: "#e2e8f0" },
                  ]}
                >
                  <Ionicons name="calendar" size={16} color="#00aacf" style={styles.fieldIcon} />
                  <View style={styles.fieldTextCol}>
                    <Text style={styles.fieldLabel}>{activeModuleMeta.date1Label}</Text>
                    <Text style={styles.fieldValue} numberOfLines={1}>
                      {formatMobileDate(checkInOffset)}
                    </Text>
                  </View>
                  {Platform.OS === "web" ? (
                    React.createElement("input", {
                      type: "date",
                      value: getIsoDateOffset(checkInOffset),
                      min: getIsoDateOffset(0),
                      "aria-label": activeModuleMeta.date1Label,
                      onChange: (e: { target: { value: string } }) =>
                        handleCheckInDatePick(e.target.value),
                      style: {
                        position: "absolute",
                        inset: 0,
                        opacity: 0,
                        width: "100%",
                        height: "100%",
                        cursor: "pointer",
                      },
                    })
                  ) : (
                    <View style={styles.stepperControls}>
                      <Pressable
                        hitSlop={6}
                        onPress={() => setCheckInOffset((v) => Math.max(0, v - 1))}
                      >
                        <Ionicons name="remove-circle-outline" size={16} color="#64748b" />
                      </Pressable>
                      <Pressable
                        hitSlop={6}
                        onPress={() => {
                          const nextIn = checkInOffset + 1;
                          setCheckInOffset(nextIn);
                          if (checkOutOffset <= nextIn) setCheckOutOffset(nextIn + 3);
                        }}
                      >
                        <Ionicons name="add-circle-outline" size={16} color="#00aacf" />
                      </Pressable>
                    </View>
                  )}
                </View>

                <View
                  style={[
                    styles.searchFieldItem,
                    isDesktopLayout
                      ? styles.searchFieldDesktopDate
                      : {
                          flex: 1,
                          borderTopWidth: 1,
                          borderLeftWidth: 1,
                          borderColor: "#e2e8f0",
                        },
                  ]}
                >
                  <Ionicons name="calendar-outline" size={16} color="#00aacf" style={styles.fieldIcon} />
                  <View style={styles.fieldTextCol}>
                    <Text style={styles.fieldLabel}>{activeModuleMeta.date2Label}</Text>
                    <Text style={styles.fieldValue} numberOfLines={1}>
                      {formatMobileDate(checkOutOffset)}
                    </Text>
                  </View>
                  {Platform.OS === "web" ? (
                    React.createElement("input", {
                      type: "date",
                      value: getIsoDateOffset(checkOutOffset),
                      min: getIsoDateOffset(checkInOffset + 1),
                      "aria-label": activeModuleMeta.date2Label,
                      onChange: (e: { target: { value: string } }) =>
                        handleCheckOutDatePick(e.target.value),
                      style: {
                        position: "absolute",
                        inset: 0,
                        opacity: 0,
                        width: "100%",
                        height: "100%",
                        cursor: "pointer",
                      },
                    })
                  ) : (
                    <View style={styles.stepperControls}>
                      <Pressable
                        hitSlop={6}
                        onPress={() => setCheckOutOffset((v) => Math.max(checkInOffset + 1, v - 1))}
                      >
                        <Ionicons name="remove-circle-outline" size={16} color="#64748b" />
                      </Pressable>
                      <Pressable
                        hitSlop={6}
                        onPress={() => setCheckOutOffset((v) => v + 1)}
                      >
                        <Ionicons name="add-circle-outline" size={16} color="#00aacf" />
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>

              {/* 3. Guests */}
              <Pressable
                style={[
                  styles.searchFieldItem,
                  isDesktopLayout
                    ? styles.searchFieldDesktopGuests
                    : { borderTopWidth: 1, borderColor: "#e2e8f0" },
                ]}
                onPress={() => {
                  const nextIdx = (GUEST_OPTIONS.indexOf(guests) + 1) % GUEST_OPTIONS.length;
                  setGuests(GUEST_OPTIONS[nextIdx]);
                }}
              >
                <Ionicons name="person" size={18} color="#00aacf" style={styles.fieldIcon} />
                <View style={styles.fieldTextCol}>
                  <Text style={styles.fieldLabel}>{activeModuleMeta.guestsLabel}</Text>
                  <Text style={styles.fieldValue} numberOfLines={1}>
                    {guests}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={18} color="#64748b" />
              </Pressable>
            </View>

            {/* Search Button */}
            <Pressable
              style={({ pressed }) => [
                styles.searchBtn,
                isDesktopLayout && styles.searchBtnDesktop,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
              onPress={handleSearch}
            >
              <Text style={styles.searchBtnText}>Search</Text>
            </Pressable>
          </View>

          {searchFeedback ? <Text style={styles.feedbackText}>{searchFeedback}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    width: "100%",
    backgroundColor: "#bbf8e9",
    alignItems: "center",
    paddingVertical: 14,
    position: "relative",
    overflow: "hidden",
  },
  mintOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(187, 248, 233, 0.72)",
  },
  heroCard: {
    borderRadius: 24,
    backgroundColor: "#d2a77c",
    overflow: "hidden",
    position: "relative",
    shadowColor: "#5eedea",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 10,
    paddingBottom: 22,
  },
  sandLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#d2a77c",
  },
  sandalsDecor: {
    position: "absolute",
    top: 12,
    opacity: 0.9,
  },
  waveOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    zIndex: 2,
  },
  oceanLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: "54%",
    overflow: "hidden",
  },
  oceanGradient: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0, 120, 150, 0.16)",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    zIndex: 10,
  },
  topNavGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  topNavLinkBtn: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  topNavLinkText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  topNavLinkActive: {
    textDecorationLine: "underline",
  },
  brandBox: {
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  explorePill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    backgroundColor: "rgba(0, 60, 80, 0.25)",
  },
  explorePillText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  heroTextSection: {
    paddingHorizontal: 16,
    marginTop: 18,
    zIndex: 10,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 16,
  },
  eyebrowPill: {
    paddingVertical: 3,
    borderBottomWidth: 1.5,
    borderBottomColor: "transparent",
  },
  eyebrowPillActive: {
    borderBottomColor: "#FFFFFF",
  },
  eyebrowText: {
    color: "rgba(255, 255, 255, 0.78)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  eyebrowTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  eyebrowDivider: {
    width: 1,
    height: 10,
    backgroundColor: "rgba(255, 255, 255, 0.65)",
  },
  heroHeading: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 30,
    marginTop: 10,
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  popularSection: {
    marginTop: 20,
    paddingLeft: 16,
    zIndex: 10,
  },
  popularHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 16,
    marginBottom: 10,
  },
  popularTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  cycleBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0, 65, 80, 0.35)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  destList: {
    gap: 12,
    paddingRight: 16,
  },
  destGridRow: {
    flexDirection: "row",
    gap: 14,
  },
  destCard: {
    width: 132,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    padding: 7,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  destCardWide: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    padding: 8,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  destCardSelected: {
    backgroundColor: "#FFFFFF",
    borderColor: "#00aacf",
    borderWidth: 2,
    transform: [{ scale: 1.03 }],
  },
  destPhotoWrapper: {
    width: "100%",
    height: 96,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#e2e8f0",
  },
  destPhoto: {
    width: "100%",
    height: "100%",
  },
  destCopy: {
    marginTop: 6,
    paddingHorizontal: 2,
  },
  destName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#023f76",
  },
  travelerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  travelerCount: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "600",
  },
  searchPanel: {
    marginHorizontal: 14,
    marginTop: 22,
    padding: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
    zIndex: 10,
  },
  searchPanelDesktop: {
    padding: 14,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.34)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
  },
  searchDesktopRowWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  searchFieldsContainer: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  searchFieldsContainerDesktop: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
  },
  searchFieldItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
    position: "relative",
  },
  searchFieldDesktopDest: {
    flex: 1.6,
    borderRightWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 12,
  },
  datesRow: {
    flexDirection: "row",
  },
  datesRowDesktop: {
    flex: 1.5,
    flexDirection: "row",
  },
  searchFieldDesktopDate: {
    flex: 1,
    borderRightWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 12,
  },
  searchFieldDesktopGuests: {
    flex: 1,
    paddingVertical: 12,
  },
  stepperControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  suggestionsDesktopBox: {
    position: "absolute",
    left: 14,
    bottom: "100%",
    marginBottom: 8,
    width: 340,
    maxHeight: 220,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 10,
    zIndex: 40,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  suggestionDesktopRow: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  searchBtnDesktop: {
    marginTop: 0,
    width: 144,
    height: 58,
    borderRadius: 14,
  },
  fieldIcon: {
    width: 22,
  },
  fieldTextCol: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0f172a",
    marginTop: 2,
  },
  fieldInput: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0f172a",
    paddingVertical: 0,
    marginTop: 2,
  },
  suggestionRow: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 2,
  },
  suggestionChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  suggestionChipActive: {
    borderColor: "#00aacf",
    backgroundColor: "#ecfeff",
  },
  suggestionChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#334155",
  },
  suggestionChipTextActive: {
    color: "#0e7490",
    fontWeight: "700",
  },
  searchBtn: {
    backgroundColor: "#e7ac72",
    borderRadius: 12,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#e7ac72",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  searchBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  feedbackText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    color: "#023f76",
  },
});
