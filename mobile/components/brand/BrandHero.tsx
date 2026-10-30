import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { getTripsApi, type TripItem } from "@/lib/apiClient";
import { MODULE_DEMO_ITEMS, TRAVEL_HERO_VIDEOS, type DemoModuleItem, type TravelHeroVideo } from "@/data/moduleDemoData";
import GujjuModuleSections from "@/components/brand/GujjuModuleSections";

interface ServiceTab {
  code: string;
  name: string;
  icon: string;
}

const BRAND_TABS: Record<string, ServiceTab[]> = {
  wanderly: [
    { code: "HOTEL", name: "Hotels", icon: "hotel" },
    { code: "TOUR", name: "Tour", icon: "route" },
    { code: "PACKAGE", name: "Packages", icon: "box" },
    { code: "ACTIVITY", name: "Activities", icon: "hiking" },
    { code: "FLIGHT", name: "Flight", icon: "plane" },
    { code: "TRANSFER", name: "Transfer", icon: "car" },
    { code: "VISA", name: "Visa", icon: "passport" },
    { code: "RESTAURANT", name: "Restaurant", icon: "utensils" },
    { code: "BUILDPACKAGE", name: "Build Package", icon: "suitcase-rolling" },
  ],
  travelpro: [
    { code: "PACKAGE", name: "Asian Packages", icon: "box" },
    { code: "HOTEL", name: "Hotels & Resorts", icon: "hotel" },
    { code: "TOUR", name: "Activities", icon: "hiking" },
    { code: "TRANSFER", name: "Transfers", icon: "car" },
    { code: "FLIGHT", name: "Flights", icon: "plane" },
    { code: "VISA", name: "Visa Services", icon: "passport" },
  ],
  mytravel: [
    { code: "HOTEL", name: "Hotel", icon: "hotel" },
    { code: "TOUR", name: "Tour", icon: "compass" },
    { code: "PACKAGE", name: "Package", icon: "umbrella-beach" },
    { code: "FLIGHT", name: "Flight", icon: "plane" },
    { code: "TRANSFER", name: "Transfer", icon: "car" },
    { code: "CARRENTAL", name: "Car Rental", icon: "car-side" },
    { code: "BUILDPACKAGE", name: "Build Package", icon: "suitcase-rolling" },
    { code: "FLIGHTHOTEL", name: "Flight+Hotel", icon: "plane-arrival" },
  ],
};

const STAR_RATINGS = ["All", "1★", "2★", "3★", "4★", "5★"];
const CATEGORIES = ["Hotel", "Aparthotel", "Apartment", "Hostel", "Villa"];
const TECHNO_CATEGORIES = [
  "All Grades",
  "5-Star Luxury",
  "4-Star Business",
  "Resort Portfolio",
  "Boutique Corporate",
];

const GUJJU_MODULE_HERO_SCENES: Record<string, {
  videoUrl: string;
  underlayImage: string;
  title: string;
  accent: string;
}> = {
  HOTEL: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    underlayImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  TOUR: {
    videoUrl: "/videos/desert-safari.mp4",
    underlayImage: "/banners/activities-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  PACKAGE: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    underlayImage: "/banners/packages-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  ACTIVITY: {
    videoUrl: "/videos/desert-safari.mp4",
    underlayImage: "/banners/activities-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  FLIGHT: {
    videoUrl: "/videos/cappadocia-balloons.mp4",
    underlayImage: "/banners/flight-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  TRANSFER: {
    videoUrl: "/videos/dubai-skyline.mp4",
    underlayImage: "/banners/transfer-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  VISA: {
    videoUrl: "/videos/world-landmarks.mp4",
    underlayImage: "/banners/visa-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  RESTAURANT: {
    videoUrl: "/videos/dubai-skyline.mp4",
    underlayImage: "/banners/restaurant-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
  BUILDPACKAGE: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    underlayImage: "/banners/mice-packages.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
  },
};

export default function BrandHero() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const isTablet = width >= 640 && width < 860;

  const { branding, primaryColor, brandKey } = useBrandConfig();

  const activeKey =
    brandKey === "travelpro"
      ? "travelpro"
      : brandKey === "mytravel"
        ? "mytravel"
        : "wanderly";

  const resolvedPrimary =
    primaryColor ||
    branding.primaryColor ||
    (activeKey === "travelpro"
      ? "#FF932C"
      : activeKey === "mytravel"
        ? "#00aacf"
        : "#2882c5");

  // Content aligned with web app/page.tsx
  const content = {
    wanderly: {
      badge: "TOP HOLIDAY ESCAPES",
      title: "Explore more. Worry less.",
      accent: "Travel With Confidence",
      subtitle:
        "Handcrafted holiday packages, best hotel rates, seamless visa services, and 24/7 on-ground assistance for unforgettable memories.",
      bgImage:
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2000&q=80",
      searchPlaceholder: "Search Goa, Dubai, Maldives, Kashmir...",
      accentColor: "#f59e0b",
      contextLabel: "NATIONALITY",
      contextOptions: ["India (IN)", "UAE (AE)", "United States (US)", "United Kingdom (UK)", "Singapore (SG)"],
    },
    travelpro: {
      badge: "CURATED JOURNEYS ACROSS ASIA",
      title: "Explore Asia with Confidence.",
      accent: "Authentic Asian Escapes",
      subtitle:
        "Curated itineraries across Thailand, Bali, Japan, Vietnam, and Singapore with local insider guides and complete booking flexibility.",
      bgImage:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80",
      searchPlaceholder: "Search Bali, Bangkok, Tokyo...",
      accentColor: "#FFB067",
      contextLabel: "DEPARTURE CITY",
      contextOptions: ["Surat, IN", "Mumbai, IN", "Delhi, IN", "Bangkok, TH", "Singapore, SG", "Bali, ID"],
    },
    mytravel: {
      badge: "GLOBAL B2B TRAVEL PLATFORM & TECHNOLOGY",
      title: "Powering Global Travel Distribution.",
      accent: "B2B Wholesale Travel Engine",
      subtitle:
        "Advanced booking engines connecting wholesale hotel inventory, global flight feeds, and real-time XML/API solutions for travel professionals.",
      bgImage:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80",
      searchPlaceholder: "Search city, hotel code...",
      accentColor: "#38bdf8",
      contextLabel: "RATE TYPE",
      contextOptions: ["B2B Wholesale Net", "Direct Contract", "Corporate Net", "XML API Feed"],
    },
  }[activeKey];

  const tabs = BRAND_TABS[activeKey] || BRAND_TABS.wanderly;
  const tabsScrollRef = useRef<ScrollView>(null);

  // Active module tab
  const [activeTab, setActiveTab] = useState<string>(tabs[0].code);

  // Form Inputs for standard Hotel / Package
  const [destinationQuery, setDestinationQuery] = useState("");
  const [contextValIndex, setContextValIndex] = useState(0);
  const [guestRooms, setGuestRooms] = useState("2 Guests, 1 Room");

  // Flight-specific inputs
  const [originCity, setOriginCity] = useState("Mumbai (BOM)");
  const [toCity, setToCity] = useState("Dubai (DXB)");
  const [travelersClass, setTravelersClass] = useState("1 Adult, Economy");

  // Transfer & Car Rental specific inputs
  const [pickupPoint, setPickupPoint] = useState("Dubai Airport (DXB)");
  const [dropoffPoint, setDropoffPoint] = useState("Downtown Hotel");
  const [vehicleClass, setVehicleClass] = useState("Toyota Innova (4-6 Pax)");

  // Activities & Tour specific inputs
  const [activityStyle, setActivityStyle] = useState("All Activities");

  // Visa specific inputs
  const [visaCountry, setVisaCountry] = useState("UAE / Dubai");
  const [visaType, setVisaType] = useState("30-Day Express Tourist");

  // Restaurant specific inputs
  const [cuisineChoice, setCuisineChoice] = useState("Jain & Pure Veg Care");

  // Filter Chips state
  const [selectedRating, setSelectedRating] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState(
    activeKey === "mytravel" ? "All Grades" : "Hotel"
  );

  // Toast / feedback message
  const [bookingToast, setBookingToast] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const [userTrips, setUserTrips] = useState<TripItem[]>([]);
  const [loadingUserTrips, setLoadingUserTrips] = useState(false);

  React.useEffect(() => {
    if (!isAuthenticated) {
      setUserTrips([]);
      return;
    }
    let isMounted = true;
    setLoadingUserTrips(true);
    getTripsApi(brandKey)
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setUserTrips(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingUserTrips(false);
      });
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeTab, brandKey]);

  // Tab scroll helpers
  const handleScrollLeft = () => {
    tabsScrollRef.current?.scrollTo({ x: 0, animated: true });
  };
  const handleScrollRight = () => {
    tabsScrollRef.current?.scrollToEnd({ animated: true });
  };

  // Dynamic Demo Inventory Filter
  const filteredDemoItems = useMemo(() => {
    return MODULE_DEMO_ITEMS.filter((item) => {
      const tabUpper = activeTab.toUpperCase();
      const codeUpper = item.moduleCode.toUpperCase();
      const matchesModule =
        tabUpper === codeUpper ||
        (tabUpper.includes("PACKAGE") && codeUpper.includes("PACKAGE")) ||
        (tabUpper.includes("HOTEL") && codeUpper.includes("HOTEL")) ||
        (tabUpper.includes("TOUR") && codeUpper.includes("TOUR")) ||
        (tabUpper.includes("ACTIVITY") && codeUpper.includes("TOUR")) ||
        (tabUpper.includes("FLIGHT") && codeUpper.includes("FLIGHT")) ||
        (tabUpper.includes("TRANSFER") &&
          (codeUpper.includes("TRANSFER") || codeUpper.includes("CARRENTAL"))) ||
        (tabUpper.includes("CARRENTAL") &&
          (codeUpper.includes("TRANSFER") || codeUpper.includes("CARRENTAL"))) ||
        (tabUpper.includes("VISA") && codeUpper.includes("VISA")) ||
        (tabUpper.includes("RESTAURANT") && codeUpper.includes("RESTAURANT")) ||
        (tabUpper.includes("BUILDPACKAGE") && codeUpper.includes("BUILDPACKAGE")) ||
        (tabUpper.includes("FLIGHTHOTEL") &&
          (codeUpper.includes("PACKAGE") || codeUpper.includes("HOTEL")));

      if (!matchesModule) return false;

      // Brand isolation
      if (item.brandKey !== "all") {
        if (activeKey === "wanderly" && item.brandKey !== "wanderly") return false;
        if (activeKey === "travelpro" && item.brandKey !== "travelpro") return false;
        if (activeKey === "mytravel" && item.brandKey !== "mytravel") return false;
      }

      // Query filter
      const queryTarget = activeTab.includes("FLIGHT") ? toCity : destinationQuery;
      if (queryTarget.trim()) {
        const q = queryTarget.toLowerCase().trim();
        const matchesQuery =
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          (item.destinationCity && item.destinationCity.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // Star rating filter
      if (selectedRating !== "All" && item.starRating) {
        if (item.starRating !== selectedRating) return false;
      }

      // Category filter
      if (
        selectedCategory &&
        selectedCategory !== "All" &&
        selectedCategory !== "All Grades" &&
        item.category
      ) {
        if (!item.category.toLowerCase().includes(selectedCategory.toLowerCase()))
          return false;
      }

      return true;
    });
  }, [activeTab, activeKey, destinationQuery, toCity, selectedRating, selectedCategory]);

  const featuredIds = useMemo(() => {
    return new Set([
      "hotel-al-khoory-dubai", "hotel-intercon-marina", "hotel-nh-palm", "hotel-millennium-mirdif", "hotel-millennium-marina",
      "act-dubai-desert-safari", "act-burj-khalifa-top", "act-dubai-frame",
      "act-universal-studios-sg", "act-gardens-bay", "act-singapore-night-safari",
      "act-bali-nusa-snorkeling", "act-bali-swing-ubud", "act-mount-batur-trek",
      "tour-dubai-grand", "tour-maldives-paradise", "tour-kashmir-paradise", "tour-santorini-aegean",
      "rest-rasoi-ghar-dubai", "rest-atithi-dubai", "rest-rajdhani-dubai", "rest-maharaja-bhog"
    ]);
  }, []);

  const displayInventory = useMemo(() => {
    if (activeKey === "wanderly") {
      return filteredDemoItems.filter((item) => !featuredIds.has(item.id));
    }
    return filteredDemoItems;
  }, [filteredDemoItems, activeKey, featuredIds]);

  const handleSearchAction = () => {
    if (activeKey === "wanderly" && activeTab.includes("FLIGHT")) {
      router.push("/flights/enquiry" as any);
      return;
    }
    setBookingToast(
      `✓ Searching ${activeTab} across verified live inventory (${filteredDemoItems.length} options ready)`
    );
  };

  // Running Multi-Destination World Travel Video Hero for GujjuTours (Continuous cross-dissolving playback)
  const [videoSlotIndex, setVideoSlotIndex] = useState(0);
  const [activeSlot, setActiveSlot] = useState<"A" | "B">("A");
  const [slotASrc, setSlotASrc] = useState(TRAVEL_HERO_VIDEOS[0]?.videoUrl || "/videos/sea-island.mp4");
  const [slotBSrc, setSlotBSrc] = useState(TRAVEL_HERO_VIDEOS[1]?.videoUrl || "/videos/dubai-skyline.mp4");
  const [isSlotAPlaying, setIsSlotAPlaying] = useState(false);
  const [isSlotBPlaying, setIsSlotBPlaying] = useState(false);
  const videoRefA = useRef<any>(null);
  const videoRefB = useRef<any>(null);

  useEffect(() => {
    if (activeKey !== "wanderly" || Platform.OS !== "web") return;

    const currentVid = activeSlot === "A" ? videoRefA.current : videoRefB.current;
    if (currentVid) {
      currentVid.muted = true;
      currentVid.defaultMuted = true;
      currentVid.playsInline = true;
      const p = currentVid.play();
      if (p !== undefined) p.catch(() => {});
    }

    const timer = setTimeout(() => {
      const nextIndex = (videoSlotIndex + 1) % TRAVEL_HERO_VIDEOS.length;
      if (activeSlot === "A") {
        const nextVid = videoRefB.current;
        if (nextVid) {
          nextVid.muted = true;
          nextVid.defaultMuted = true;
          nextVid.playsInline = true;
          const p = nextVid.play();
          if (p !== undefined) p.catch(() => {});
        }
        setActiveSlot("B");
        setVideoSlotIndex(nextIndex);
        setTimeout(() => {
          const subsequentIndex = (nextIndex + 1) % TRAVEL_HERO_VIDEOS.length;
          setSlotASrc(TRAVEL_HERO_VIDEOS[subsequentIndex].videoUrl);
        }, 1200);
      } else {
        const nextVid = videoRefA.current;
        if (nextVid) {
          nextVid.muted = true;
          nextVid.defaultMuted = true;
          nextVid.playsInline = true;
          const p = nextVid.play();
          if (p !== undefined) p.catch(() => {});
        }
        setActiveSlot("A");
        setVideoSlotIndex(nextIndex);
        setTimeout(() => {
          const subsequentIndex = (nextIndex + 1) % TRAVEL_HERO_VIDEOS.length;
          setSlotBSrc(TRAVEL_HERO_VIDEOS[subsequentIndex].videoUrl);
        }, 1200);
      }
    }, 12000);

    return () => clearTimeout(timer);
  }, [activeKey, activeSlot, videoSlotIndex]);

  // Current active module scene for GujjuTours
  const currentModuleScene = useMemo(() => {
    return GUJJU_MODULE_HERO_SCENES[activeTab.toUpperCase()] || GUJJU_MODULE_HERO_SCENES.HOTEL;
  }, [activeTab]);

  // Immediate module background switch when user clicks ANY module tab
  useEffect(() => {
    if (activeKey !== "wanderly" || Platform.OS !== "web") return;
    const scene = GUJJU_MODULE_HERO_SCENES[activeTab.toUpperCase()] || GUJJU_MODULE_HERO_SCENES.HOTEL;
    if (activeSlot === "A") {
      setSlotBSrc(scene.videoUrl);
      const timer = setTimeout(() => {
        const nextVid = videoRefB.current;
        if (nextVid) {
          nextVid.muted = true;
          nextVid.defaultMuted = true;
          nextVid.playsInline = true;
          const p = nextVid.play();
          if (p !== undefined) p.catch(() => {});
        }
        setActiveSlot("B");
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setSlotASrc(scene.videoUrl);
      const timer = setTimeout(() => {
        const nextVid = videoRefA.current;
        if (nextVid) {
          nextVid.muted = true;
          nextVid.defaultMuted = true;
          nextVid.playsInline = true;
          const p = nextVid.play();
          if (p !== undefined) p.catch(() => {});
        }
        setActiveSlot("A");
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeTab, activeKey]);

  return (
    <View style={styles.container}>
      {/* 1) Immersive Hero Banner with Running World Travel Video for GujjuTours */}
      <View
        style={[
          styles.heroBackgroundContainer,
          isDesktop ? styles.heroBackgroundDesktop : null,
          activeKey === "wanderly"
            ? {
                alignItems: "flex-start",
                justifyContent: "flex-end",
                paddingBottom: isDesktop ? 100 : 70,
                paddingHorizontal: isDesktop ? 40 : 20,
              }
            : null,
        ]}
      >
        {activeKey === "wanderly" ? (
          Platform.OS === "web" ? (
            <>
              <Image
                source={{ uri: currentModuleScene.underlayImage }}
                style={styles.heroBackgroundImage}
                contentFit="cover"
              />
              {React.createElement("video", {
                key: `mob-vid-${currentModuleScene.videoUrl}`,
                src: currentModuleScene.videoUrl,
                autoPlay: true,
                muted: true,
                loop: true,
                playsInline: true,
                preload: "auto",
                onCanPlay: (e: any) => {
                  e.currentTarget.muted = true;
                  const p = e.currentTarget.play();
                  if (p !== undefined) p.catch(() => {});
                },
                style: {
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.95,
                  zIndex: 2,
                  pointerEvents: "none",
                },
              })}
            </>
          ) : (
            <Image
              source={{ uri: TRAVEL_HERO_VIDEOS[videoSlotIndex]?.posterUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80" }}
              style={styles.heroBackgroundImage}
              contentFit="cover"
              transition={300}
            />
          )
        ) : (
          <Image
            source={{ uri: content.bgImage }}
            style={styles.heroBackgroundImage}
            contentFit="cover"
            transition={400}
          />
        )}
        <View
          style={[
            styles.heroOverlay,
            activeKey === "wanderly"
              ? { backgroundColor: "rgba(10, 15, 30, 0.38)" }
              : null,
          ]}
        />

        {/* Hero Headings - Medium Size, Left-aligned for GujjuTours */}
        <View
          style={[
            styles.heroContent,
            activeKey === "wanderly"
              ? {
                  alignItems: "flex-start",
                  width: "100%",
                  maxWidth: isDesktop ? 900 : "100%",
                }
              : null,
          ]}
        >
          {activeKey !== "wanderly" && (
            <View
              style={[
                styles.badgePill,
                {
                  backgroundColor: `${resolvedPrimary}33`,
                  borderColor: `${resolvedPrimary}77`,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: resolvedPrimary === "#2882c5" ? "#93c5fd" : resolvedPrimary },
                ]}
              >
                {content.badge}
              </Text>
            </View>
          )}

          <Text
            style={[
              styles.heroTitle,
              isDesktop ? styles.heroTitleDesktop : null,
              activeKey === "wanderly"
                ? {
                    textAlign: "left",
                    fontSize: isDesktop ? 26 : 20,
                    lineHeight: isDesktop ? 32 : 25,
                  }
                : null,
            ]}
          >
            {activeKey === "wanderly" ? currentModuleScene.title : content.title}
          </Text>
          <Text
            style={[
              styles.heroAccent,
              { color: content.accentColor },
              isDesktop ? styles.heroAccentDesktop : null,
              activeKey === "wanderly"
                ? {
                    textAlign: "left",
                    fontSize: isDesktop ? 22 : 17,
                    lineHeight: isDesktop ? 28 : 22,
                    marginTop: 2,
                  }
                : null,
            ]}
          >
            {activeKey === "wanderly" ? currentModuleScene.accent : content.accent}
          </Text>
          {activeKey !== "wanderly" && (
            <Text style={[styles.heroSubtitle, isDesktop ? styles.heroSubtitleDesktop : null]}>
              {content.subtitle}
            </Text>
          )}
        </View>
      </View>

      {/* 2) Floating Overlapping Search & Booking Card */}
      <View
        style={[
          styles.searchCard,
          isDesktop ? styles.searchCardDesktop : null,
        ]}
      >
        {/* Service Module Tabs Row with Scroll Controls */}
        <View style={styles.tabsWrapperRow}>
          {activeKey === "mytravel" && (
            <Pressable
              onPress={handleScrollLeft}
              style={styles.scrollArrowBtn}
              accessibilityLabel="Scroll tabs left"
            >
              <Text style={styles.scrollArrowText}>◀</Text>
            </Pressable>
          )}

          <ScrollView
            ref={tabsScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.code;
              return (
                <Pressable
                  key={tab.code}
                  onPress={() => {
                    setActiveTab(tab.code);
                    setBookingToast(null);
                  }}
                  style={[
                    styles.tabButton,
                    isActive
                      ? [styles.tabButtonActive, { backgroundColor: resolvedPrimary }]
                      : styles.tabButtonInactive,
                  ]}
                >
                  <FontAwesome5
                    name={tab.icon as any}
                    size={13}
                    color={isActive ? "#FFFFFF" : "#64748B"}
                  />
                  <Text
                    style={[
                      styles.tabButtonText,
                      isActive ? styles.tabButtonTextActive : styles.tabButtonTextInactive,
                    ]}
                  >
                    {tab.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {activeKey === "mytravel" && (
            <Pressable
              onPress={handleScrollRight}
              style={styles.scrollArrowBtn}
              accessibilityLabel="Scroll tabs right"
            >
              <Text style={styles.scrollArrowText}>▶</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.divider} />

        {/* Dynamic Input Fields based on activeTab */}
        {activeTab.includes("FLIGHT") ? (
          /* --- FLIGHT SEARCH FIELDS --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            <View style={[styles.inputField, isDesktop ? { flex: 1.2 } : null]}>
              <Text style={styles.inputLabel}>FROM (ORIGIN)</Text>
              <View style={styles.inputInner}>
                <Ionicons name="airplane-outline" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Departure city..."
                  placeholderTextColor="#94A3B8"
                  value={originCity}
                  onChangeText={setOriginCity}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.2 } : null]}>
              <Text style={styles.inputLabel}>TO (DESTINATION)</Text>
              <View style={styles.inputInner}>
                <Ionicons name="location-sharp" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Arrival city..."
                  placeholderTextColor="#94A3B8"
                  value={toCity}
                  onChangeText={setToCity}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>DEPARTURE / RETURN</Text>
              <View style={styles.inputInner}>
                <Ionicons name="calendar-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  2026-10-01 - 2026-10-06
                </Text>
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>TRAVELERS & CLASS</Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "1 Adult, Economy",
                    "2 Adults, Economy",
                    "2 Adults, Business",
                    "Family, Economy",
                  ];
                  const nextIdx = (opts.indexOf(travelersClass) + 1) % opts.length;
                  setTravelersClass(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="people-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {travelersClass}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchSubmitButton,
                isDesktop ? styles.searchSubmitButtonDesktop : null,
                { backgroundColor: resolvedPrimary },
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSearchAction}
            >
              <Ionicons name="search" size={18} color="#FFFFFF" />
              <Text style={styles.searchSubmitText}>Search Flights</Text>
            </Pressable>
          </View>
        ) : activeTab.includes("TRANSFER") || activeTab.includes("CARRENTAL") ? (
          /* --- TRANSFER & CAR RENTAL FIELDS --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            <View style={[styles.inputField, isDesktop ? { flex: 1.2 } : null]}>
              <Text style={styles.inputLabel}>PICKUP POINT</Text>
              <View style={styles.inputInner}>
                <Ionicons name="location-sharp" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Airport or hotel address..."
                  placeholderTextColor="#94A3B8"
                  value={pickupPoint}
                  onChangeText={setPickupPoint}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.2 } : null]}>
              <Text style={styles.inputLabel}>DROP-OFF POINT</Text>
              <View style={styles.inputInner}>
                <Ionicons name="flag-outline" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Hotel, resort or city..."
                  placeholderTextColor="#94A3B8"
                  value={dropoffPoint}
                  onChangeText={setDropoffPoint}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>DATE & TIME</Text>
              <View style={styles.inputInner}>
                <Ionicons name="time-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  2026-10-01 at 10:00 AM
                </Text>
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>VEHICLE CATEGORY</Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "Toyota Innova (4-6 Pax)",
                    "Executive Sedan (1-3 Pax)",
                    "Luxury VIP Mercedes",
                    "35-Seat Tourist Bus",
                  ];
                  const nextIdx = (opts.indexOf(vehicleClass) + 1) % opts.length;
                  setVehicleClass(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="car-sport-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {vehicleClass}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchSubmitButton,
                isDesktop ? styles.searchSubmitButtonDesktop : null,
                { backgroundColor: resolvedPrimary },
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSearchAction}
            >
              <Ionicons name="search" size={18} color="#FFFFFF" />
              <Text style={styles.searchSubmitText}>
                {activeTab.includes("CARRENTAL") ? "Search Rentals" : "Search Transfers"}
              </Text>
            </Pressable>
          </View>
        ) : activeTab.includes("TOUR") || activeTab.includes("ACTIVITY") ? (
          /* --- ACTIVITIES & TOURS FIELDS --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            <View style={[styles.inputField, isDesktop ? { flex: 1.3 } : null]}>
              <Text style={styles.inputLabel}>DESTINATION</Text>
              <View style={styles.inputInner}>
                <Ionicons name="location-sharp" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Dubai, Bali, Singapore..."
                  placeholderTextColor="#94A3B8"
                  value={destinationQuery}
                  onChangeText={setDestinationQuery}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>
                {activeTab === "TOUR" ? "TOUR STYLE" : "ACTIVITY STYLE"}
              </Text>
              <Pressable
                onPress={() => {
                  const opts =
                    activeTab === "TOUR"
                      ? [
                          "All Tours",
                          "Sightseeing & Heritage",
                          "Desert Safari & Camp",
                          "Island & Speedboat",
                          "Private Guided Tour",
                        ]
                      : [
                          "All Activities",
                          "Desert Safari & Dunes",
                          "Water Sports & Snorkel",
                          "Theme Parks & Passes",
                        ];
                  const nextIdx = (opts.indexOf(activityStyle) + 1) % opts.length;
                  setActivityStyle(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="compass-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {activityStyle}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>
                {activeTab === "TOUR" ? "TOUR DATE" : "ACTIVITY DATE"}
              </Text>
              <View style={styles.inputInner}>
                <Ionicons name="calendar-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  2026-10-02
                </Text>
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>
                {activeTab === "TOUR" ? "TRAVELERS" : "PARTICIPANTS"}
              </Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "2 Participants",
                    "1 Participant",
                    "Family (4 Participants)",
                    "Group 10+",
                  ];
                  const nextIdx = (opts.indexOf(guestRooms) + 1) % opts.length;
                  setGuestRooms(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="people-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {guestRooms}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={{ gap: 8, width: isDesktop ? "auto" : "100%" }}>
              <Pressable
                style={({ pressed }) => [
                  styles.searchSubmitButton,
                  isDesktop ? styles.searchSubmitButtonDesktop : null,
                  { backgroundColor: resolvedPrimary },
                  pressed && { opacity: 0.85 },
                ]}
                onPress={handleSearchAction}
              >
                <Ionicons name="search" size={18} color="#FFFFFF" />
                <Text style={styles.searchSubmitText}>
                  {activeTab === "TOUR" ? "Search Tours" : "Search Activities"}
                </Text>
              </Pressable>
              {activeTab === "TOUR" && (
                <Pressable
                  style={({ pressed }) => [
                    styles.searchSubmitButton,
                    isDesktop ? styles.searchSubmitButtonDesktop : null,
                    { backgroundColor: "#059669", paddingVertical: 8 },
                    pressed && { opacity: 0.85 },
                  ]}
                  onPress={() => router.push("/trips/create" as any)}
                >
                  <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
                  <Text style={[styles.searchSubmitText, { fontSize: 13 }]}>Plan Custom Tour</Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : activeTab.includes("VISA") ? (
          /* --- VISA SERVICES FIELDS --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            <View style={[styles.inputField, isDesktop ? { flex: 1.3 } : null]}>
              <Text style={styles.inputLabel}>COUNTRY OF TRAVEL</Text>
              <View style={styles.inputInner}>
                <FontAwesome5 name="passport" size={15} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="UAE, Singapore, Thailand..."
                  placeholderTextColor="#94A3B8"
                  value={visaCountry}
                  onChangeText={setVisaCountry}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>CITIZEN OF (PASSPORT)</Text>
              <Pressable
                onPress={() => {
                  setContextValIndex((prev) => (prev + 1) % content.contextOptions.length);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="globe-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {content.contextOptions[contextValIndex % content.contextOptions.length]}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>TRAVEL DATE</Text>
              <View style={styles.inputInner}>
                <Ionicons name="calendar-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  2026-10-15
                </Text>
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>VISA CATEGORY</Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "30-Day Express Tourist",
                    "60-Day Multiple Entry",
                    "Transit Visa (96h)",
                    "Business / Investor",
                  ];
                  const nextIdx = (opts.indexOf(visaType) + 1) % opts.length;
                  setVisaType(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="document-text-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {visaType}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchSubmitButton,
                isDesktop ? styles.searchSubmitButtonDesktop : null,
                { backgroundColor: resolvedPrimary },
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSearchAction}
            >
              <Ionicons name="search" size={18} color="#FFFFFF" />
              <Text style={styles.searchSubmitText}>Check Visa</Text>
            </Pressable>
          </View>
        ) : activeTab.includes("RESTAURANT") ? (
          /* --- RESTAURANT FIELDS --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            <View style={[styles.inputField, isDesktop ? { flex: 1.3 } : null]}>
              <Text style={styles.inputLabel}>CITY / AREA</Text>
              <View style={styles.inputInner}>
                <Ionicons name="location-sharp" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Dubai Marina, Goa, Bangkok..."
                  placeholderTextColor="#94A3B8"
                  value={destinationQuery}
                  onChangeText={setDestinationQuery}
                />
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.2 } : null]}>
              <Text style={styles.inputLabel}>CUISINE PREFERENCE</Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "Jain & Pure Veg Care",
                    "Indian Mughlai Delights",
                    "Seafood & Continental",
                    "Authentic Thai & Pan-Asian",
                  ];
                  const nextIdx = (opts.indexOf(cuisineChoice) + 1) % opts.length;
                  setCuisineChoice(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="restaurant-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {cuisineChoice}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>DINING TIME</Text>
              <View style={styles.inputInner}>
                <Ionicons name="time-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  Tonight at 8:00 PM
                </Text>
              </View>
            </View>

            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>PARTY SIZE</Text>
              <Pressable
                onPress={() => {
                  const opts = ["2 Guests", "4 Guests", "Family Table (6)", "Private Room 10+"];
                  const nextIdx = (opts.indexOf(guestRooms) + 1) % opts.length;
                  setGuestRooms(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="people-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {guestRooms}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.searchSubmitButton,
                isDesktop ? styles.searchSubmitButtonDesktop : null,
                { backgroundColor: resolvedPrimary },
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSearchAction}
            >
              <Ionicons name="search" size={18} color="#FFFFFF" />
              <Text style={styles.searchSubmitText}>Find Tables</Text>
            </Pressable>
          </View>
        ) : (
          /* --- DEFAULT: HOTELS / PACKAGES / BUILDPACKAGE / FLIGHT+HOTEL --- */
          <View style={isDesktop ? styles.inputsRowDesktop : styles.inputsGridMobile}>
            {/* Destination Input */}
            <View style={[styles.inputField, isDesktop ? { flex: 1.4 } : null]}>
              <Text style={styles.inputLabel}>DESTINATION</Text>
              <View style={styles.inputInner}>
                <Ionicons name="location-sharp" size={16} color="#94A3B8" />
                <TextInput
                  style={styles.textInput}
                  placeholder={
                    activeTab.includes("PACKAGE")
                      ? "Search Goa, Dubai, Bali, Thailand..."
                      : content.searchPlaceholder
                  }
                  placeholderTextColor="#94A3B8"
                  value={destinationQuery}
                  onChangeText={setDestinationQuery}
                  returnKeyType="search"
                  onSubmitEditing={handleSearchAction}
                />
                {destinationQuery ? (
                  <Pressable onPress={() => setDestinationQuery("")}>
                    <Ionicons name="close-circle" size={16} color="#94A3B8" />
                  </Pressable>
                ) : null}
              </View>
            </View>

            {/* Context Field (Nationality / Departure City / Rate Type) */}
            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>{content.contextLabel}</Text>
              <Pressable
                onPress={() => {
                  setContextValIndex((prev) => (prev + 1) % content.contextOptions.length);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="globe-outline" size={16} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {content.contextOptions[contextValIndex % content.contextOptions.length]}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            {/* Dates Field */}
            <View style={[styles.inputField, isDesktop ? { flex: 1.1 } : null]}>
              <Text style={styles.inputLabel}>CHECK-IN / OUT</Text>
              <View style={styles.inputInner}>
                <Ionicons name="calendar-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  2026-10-01 - 2026-10-05
                </Text>
              </View>
            </View>

            {/* Guests & Rooms */}
            <View style={[styles.inputField, isDesktop ? { flex: 1.0 } : null]}>
              <Text style={styles.inputLabel}>GUESTS & ROOMS</Text>
              <Pressable
                onPress={() => {
                  const opts = [
                    "2 Guests, 1 Room",
                    "1 Guest, 1 Room",
                    "2 Adults, 2 Kids (1 Room)",
                    "4 Guests, 2 Rooms",
                  ];
                  const nextIdx = (opts.indexOf(guestRooms) + 1) % opts.length;
                  setGuestRooms(opts[nextIdx]);
                }}
                style={styles.inputInner}
              >
                <Ionicons name="people-outline" size={15} color="#94A3B8" />
                <Text style={styles.staticFieldText} numberOfLines={1}>
                  {guestRooms}
                </Text>
                <Ionicons name="chevron-down" size={14} color="#94A3B8" />
              </Pressable>
            </View>

            {/* Search Trigger Button */}
            <Pressable
              style={({ pressed }) => [
                styles.searchSubmitButton,
                isDesktop ? styles.searchSubmitButtonDesktop : null,
                { backgroundColor: resolvedPrimary },
                pressed && { opacity: 0.85 },
              ]}
              onPress={handleSearchAction}
            >
              <Ionicons name="search" size={18} color="#FFFFFF" />
              <Text style={styles.searchSubmitText}>Search</Text>
            </Pressable>
          </View>
        )}

        {/* Quick Filter Chips (Matching User Screenshots Exactly) */}
        {activeKey === "mytravel" ? (
          /* Screenshot 3: Technoheaven Hotel Category */
          <View style={[styles.filterSection, isDesktop ? styles.filterSectionDesktop : null]}>
            <View style={styles.filterRow}>
              <Text style={styles.filterHeader}>Hotel Category:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipsRow}
              >
                {TECHNO_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setSelectedCategory(cat)}
                      style={[
                        styles.filterChip,
                        isSelected && [
                          styles.filterChipActive,
                          { backgroundColor: resolvedPrimary },
                        ],
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        ) : (
          /* Screenshot 1 & 2: TripGoAsia and GujjuTours (Star Rating & Category) */
          <View style={[styles.filterSection, isDesktop ? styles.filterSectionDesktop : null]}>
            <View style={styles.filterRow}>
              <Text style={styles.filterHeader}>Star Rating:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipsRow}
              >
                {STAR_RATINGS.map((star) => {
                  const isSelected = selectedRating === star;
                  return (
                    <Pressable
                      key={star}
                      onPress={() => setSelectedRating(star)}
                      style={[
                        styles.filterChip,
                        isSelected && [
                          styles.filterChipActive,
                          { backgroundColor: resolvedPrimary },
                        ],
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          isSelected && styles.filterChipTextActive,
                        ]}
                      >
                        {star}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={[styles.filterRow, isDesktop ? { marginTop: 0 } : { marginTop: 8 }]}>
              <Text style={styles.filterHeader}>Category:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChipsRow}
              >
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setSelectedCategory(cat)}
                      style={[
                        styles.filterTag,
                        isSelected && [
                          styles.filterTagActive,
                          {
                            borderColor: resolvedPrimary,
                            backgroundColor: `${resolvedPrimary}14`,
                          },
                        ],
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterTagText,
                          isSelected && { color: resolvedPrimary, fontWeight: "800" },
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        )}

        {/* Interactive Booking / Selection Feedback Toast */}
        {bookingToast && (
          <View style={styles.toastBanner}>
            <View style={styles.toastInner}>
              <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
              <Text style={styles.toastText} numberOfLines={2}>
                {bookingToast}
              </Text>
            </View>
            <Pressable onPress={() => setBookingToast(null)}>
              <Ionicons name="close" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>

      {/* GujjuTours Trips Hub for Tour (outside the card) */}
      {activeKey === "wanderly" && activeTab === "TOUR" && (
        <View style={{
          marginHorizontal: 16,
          marginTop: 16,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "#BAE6FD",
          backgroundColor: "#F0F9FF",
          padding: 16,
        }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <FontAwesome5 name="route" size={18} color={resolvedPrimary} />
              <View>
                <Text style={{ fontSize: 16, fontWeight: "800", color: "#0F172A" }}>
                  GujjuTours Trips & Itinerary Hub
                </Text>
                <Text style={{ fontSize: 11, color: "#64748B" }}>
                  Your personalized vacation planner & booked tours
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                onPress={() => router.push("/trips/create" as any)}
                style={{ backgroundColor: resolvedPrimary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>+ Plan Tour</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/(tabs)/trips" as any)}
                style={{ backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CBD5E1", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
              >
                <Text style={{ color: "#334155", fontSize: 12, fontWeight: "700" }}>
                  All Trips {userTrips.length > 0 ? `(${userTrips.length})` : ""}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Booked trips preview if authenticated */}
          {isAuthenticated ? (
            userTrips.length > 0 ? (
              <View style={{ gap: 8, marginTop: 4 }}>
                <Text style={{ fontSize: 11, fontWeight: "800", color: "#475569", textTransform: "uppercase" }}>
                  Your Booked Trips ({userTrips.length})
                </Text>
                {userTrips.slice(0, 2).map((trip) => (
                  <Pressable
                    key={trip.id}
                    onPress={() => router.push(`/trips/${trip.id}` as any)}
                    style={{ backgroundColor: "#FFFFFF", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#E2E8F0" }}
                  >
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Text style={{ fontSize: 14, fontWeight: "800", color: "#0F172A" }}>
                        📍 {trip.destinationName}
                      </Text>
                      <View style={{ backgroundColor: trip.paymentStatus === "paid" ? "#DCFCE7" : "#FEF3C7", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 }}>
                        <Text style={{ fontSize: 10, fontWeight: "800", color: trip.paymentStatus === "paid" ? "#15803D" : "#B45309" }}>
                          {trip.paymentStatus === "paid" ? "Paid" : "Pending"}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                      {trip.startDate?.slice(0, 10)} → {trip.endDate?.slice(0, 10)} • {trip.travelers} traveler(s)
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={{ backgroundColor: "#FFFFFF", borderRadius: 12, padding: 12, borderWidth: 1, borderStyle: "dashed", borderColor: "#CBD5E1" }}>
                <Text style={{ fontSize: 12, color: "#475569" }}>
                  No booked trips yet. Select from our signature tours below or build a custom itinerary!
                </Text>
              </View>
            )
          ) : (
            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 12, padding: 10, borderWidth: 1, borderColor: "#E2E8F0", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontSize: 11, color: "#475569", flex: 1 }}>
                Already have a booking? Sign in to view your itinerary.
              </Text>
              <Pressable
                onPress={() => router.push("/login" as any)}
                style={{ paddingHorizontal: 10, paddingVertical: 4, backgroundColor: "#F1F5F9", borderRadius: 6 }}
              >
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#2563EB" }}>Sign In</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* GujjuTours Themed Landing Content (outside search card) */}
      {activeKey === "wanderly" && (
        <View style={{ marginHorizontal: 16, marginTop: 16 }}>
          <GujjuModuleSections
            activeTab={activeTab}
            resolvedPrimary={resolvedPrimary}
            demoItems={MODULE_DEMO_ITEMS}
            userTrips={userTrips}
            isAuthenticated={isAuthenticated}
            onSelectCityFilter={(city) => {
              setDestinationQuery(city);
            }}
            onBookNow={(item) => {
              if (activeTab === "TOUR") {
                const destParam = item.destinationCity?.toLowerCase() || item.id;
                router.push(`/trips/create?destinationId=${encodeURIComponent(destParam)}&destinationName=${encodeURIComponent(item.title)}` as any);
              } else {
                setBookingToast(`✓ Selected ${item.title} (${item.price} / ${item.unit})! Added to your booking session.`);
                setTimeout(() => setBookingToast(null), 4000);
              }
            }}
          />
        </View>
      )}

      {/* Live Available Results Section: Only shown for non-wanderly brands */}
      {activeKey !== "wanderly" && (
        <View style={[styles.liveResultsSection, { marginHorizontal: 16, marginTop: 16 }]}>
          <View style={styles.liveResultsHeader}>
            <View style={styles.liveIndicatorRow}>
              <View style={styles.liveIndicatorDotOuter}>
                <View style={styles.liveIndicatorDotInner} />
              </View>
              <Text style={styles.liveResultsTitle}>
                {destinationQuery.trim() ? `SEARCH RESULTS FOR "${destinationQuery.toUpperCase()}"` : `LIVE AVAILABLE ${activeTab} INVENTORY`}
              </Text>
            </View>
            <View style={styles.resultsBadge}>
              <Text style={styles.resultsBadgeText}>
                Found {displayInventory.length} matching options
              </Text>
            </View>
          </View>

          {displayInventory.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={32} color="#94A3B8" />
              <Text style={styles.emptyTitle}>
                No inventory found for your current search criteria.
              </Text>
              <Text style={styles.emptySubtitle}>
                Try clearing your search query or choosing a different tab.
              </Text>
              <Pressable
                onPress={() => {
                  setDestinationQuery("");
                  setToCity("");
                  setSelectedRating("All");
                  setSelectedCategory("All");
                }}
                style={[styles.resetButton, { backgroundColor: resolvedPrimary }]}
              >
                <Text style={styles.resetButtonText}>Reset All Filters</Text>
              </Pressable>
            </View>
          ) : (
            <View
              style={[
                styles.cardsContainer,
                isDesktop || isTablet ? styles.cardsContainerGrid : null,
              ]}
            >
              {displayInventory.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.cardWrapper,
                    isDesktop
                      ? styles.cardWrapperDesktop
                      : isTablet
                        ? styles.cardWrapperTablet
                        : null,
                  ]}
                >
                  <View style={styles.cardImageContainer}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.cardImage}
                      contentFit="cover"
                      transition={300}
                    />
                    {item.badge ? (
                      <View
                        style={[
                          styles.cardBadgePill,
                          { backgroundColor: resolvedPrimary },
                        ]}
                      >
                        <Text style={styles.cardBadgeText}>{item.badge}</Text>
                      </View>
                    ) : null}
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={11} color="#D97706" />
                      <Text style={styles.ratingBadgeText}>{item.rating}</Text>
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.cardLocationRow}>
                      <Ionicons name="location-sharp" size={12} color="#0284C7" />
                      <Text style={styles.cardLocationText} numberOfLines={1}>
                        {item.location}
                      </Text>
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                      {item.subtitle}
                    </Text>

                    <View style={styles.featuresRow}>
                      {item.features.slice(0, 2).map((feat, fIdx) => (
                        <View key={fIdx} style={styles.featurePill}>
                          <Text style={styles.featurePillText} numberOfLines={1}>
                            ✓ {feat}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.cardFooter}>
                      <View>
                        <Text style={styles.pricePrefix}>Starting from</Text>
                        <Text style={styles.priceValue}>{item.price} <Text style={styles.priceUnit}>/ {item.unit}</Text></Text>
                      </View>
                      <Pressable
                        onPress={() => {
                          if (activeTab.includes("TOUR") || activeTab.includes("ACTIVITY")) {
                            router.push(`/tours/${item.id}` as any);
                          } else if (activeTab.includes("PACKAGE")) {
                            router.push(`/packages/${item.id}` as any);
                          } else if (activeTab.includes("TRANSFER")) {
                            router.push(`/transfers/${item.id}` as any);
                          } else if (activeTab.includes("VISA")) {
                            router.push(`/visas/${item.id}` as any);
                          } else if (activeTab.includes("RESTAURANT")) {
                            router.push(`/restaurants/${item.id}` as any);
                          } else {
                            router.push(`/hotels/${item.id}` as any);
                          }
                        }}
                        style={[
                          styles.bookNowButton,
                          { backgroundColor: resolvedPrimary },
                        ]}
                      >
                        <Text style={styles.bookNowText}>
                          View Details →
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#F8FAFC",
  },
  heroBackgroundContainer: {
    position: "relative",
    width: "100%",
    minHeight: 340,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 70,
    backgroundColor: "#0A0F1D",
  },
  heroBackgroundDesktop: {
    minHeight: 460,
    paddingTop: 60,
    paddingBottom: 100,
  },
  heroBackgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.85,
  },
  heroOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(10, 15, 30, 0.65)",
  },
  heroContent: {
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    maxWidth: 800,
    zIndex: 2,
  },
  badgePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  heroTitleDesktop: {
    fontSize: 52,
    letterSpacing: -1,
  },
  heroAccent: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  heroAccentDesktop: {
    fontSize: 42,
    marginTop: 6,
    marginBottom: 12,
  },
  heroSubtitle: {
    fontSize: 13,
    color: "#CBD5E1",
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  heroSubtitleDesktop: {
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 680,
  },
  searchCard: {
    marginTop: -44,
    marginHorizontal: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 10,
    marginBottom: 20,
  },
  searchCardDesktop: {
    maxWidth: 1180,
    width: "94%",
    marginHorizontal: "auto",
    marginTop: -65,
    padding: 22,
    borderRadius: 24,
  },
  tabsWrapperRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  scrollArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 3,
  },
  scrollArrowText: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "800",
  },
  tabsScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 6,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  tabButtonActive: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabButtonInactive: {
    backgroundColor: "#F8FAFC",
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
  tabButtonTextActive: {
    color: "#FFFFFF",
  },
  tabButtonTextInactive: {
    color: "#475569",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },
  inputsGridMobile: {
    gap: 10,
  },
  inputsRowDesktop: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  inputField: {
    gap: 5,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.6,
  },
  inputInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 46,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "#1E293B",
    padding: 0,
  },
  staticFieldText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    color: "#334155",
  },
  searchSubmitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  searchSubmitButtonDesktop: {
    minHeight: 46,
    marginTop: 0,
  },
  searchSubmitText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  filterSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  filterSectionDesktop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    width: 82,
  },
  filterChipsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  filterChipActive: {
    backgroundColor: "#2882c5",
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  filterTag: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  filterTagActive: {
    backgroundColor: "#F0F9FF",
    borderColor: "#2882c5",
  },
  filterTagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  toastBanner: {
    marginTop: 14,
    backgroundColor: "#10B981",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toastInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  toastText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  liveResultsSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  liveResultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  liveIndicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveIndicatorDotOuter: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(16, 185, 129, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  liveIndicatorDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  liveResultsTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#1E293B",
    letterSpacing: 0.8,
  },
  resultsBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  resultsBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#334155",
    marginTop: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
  resetButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resetButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  cardsContainer: {
    gap: 14,
  },
  cardsContainerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  cardWrapper: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardWrapperTablet: {
    width: "48.5%",
  },
  cardWrapperDesktop: {
    width: "32.2%",
  },
  cardImageContainer: {
    position: "relative",
    width: "100%",
    height: 160,
    backgroundColor: "#E2E8F0",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardBadgePill: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cardBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  ratingBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ratingBadgeText: {
    color: "#D97706",
    fontSize: 11,
    fontWeight: "900",
  },
  cardBody: {
    padding: 14,
  },
  cardLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  cardLocationText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 10,
  },
  featuresRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 12,
  },
  featurePill: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featurePillText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#475569",
  },
  cardFooter: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pricePrefix: {
    fontSize: 9,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  priceValue: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
  },
  priceUnit: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  bookNowButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookNowText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
