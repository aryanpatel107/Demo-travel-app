"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getDestinations, getTrips, type Destination } from "@/lib/apiClient";
import DestinationCard from "@/components/DestinationCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { MODULE_DEMO_ITEMS, TRAVEL_HERO_VIDEOS, type DemoModuleItem, type TravelHeroVideo } from "@/data/moduleDemoData";
import GujjuModuleSections from "@/components/home/GujjuModuleSections";

interface ServiceModuleItem {
  serviceTypeId?: number;
  serviceCode?: string;
  code?: string;
  serviceName?: string;
  name?: string;
  serviceIcon?: string;
  icon?: string;
  [key: string]: unknown;
}

const DEFAULT_ICONS: Record<string, string> = {
  HOTEL: "🏨",
  TOUR: "🧭",
  PACKAGE: "📦",
  ACTIVITY: "🏄",
  FLIGHT: "✈️",
  TRANSFER: "🚗",
  VISA: "🛂",
  RESTAURANT: "🍽️",
  BUILDPACKAGE: "🧳",
  CARRENTAL: "✨",
  FLIGHTHOTEL: "🎈",
  MICE: "💼",
};

const BRAND_DEFAULT_MODULES: Record<string, ServiceModuleItem[]> = {
  wanderly: [
    { serviceTypeId: 1, serviceCode: "HOTEL", serviceName: "Hotels", icon: "🏨" },
    { serviceTypeId: 2, serviceCode: "TOUR", serviceName: "Tour", icon: "/tour.svg", serviceIcon: "/tour.svg" },
    { serviceTypeId: 3, serviceCode: "PACKAGE", serviceName: "Packages", icon: "📦" },
    { serviceTypeId: 4, serviceCode: "ACTIVITY", serviceName: "Activities", icon: "🏄" },
    { serviceTypeId: 5, serviceCode: "FLIGHT", serviceName: "Flight", icon: "✈️" },
    { serviceTypeId: 6, serviceCode: "TRANSFER", serviceName: "Transfer", icon: "🚗" },
    { serviceTypeId: 7, serviceCode: "VISA", serviceName: "Visa", icon: "🛂" },
    { serviceTypeId: 8, serviceCode: "RESTAURANT", serviceName: "Restaurant", icon: "🍽️" },
    { serviceTypeId: 9, serviceCode: "BUILDPACKAGE", serviceName: "Build Package", icon: "🧳" },
  ],
  travelpro: [
    { serviceTypeId: 1, serviceCode: "PACKAGE", serviceName: "Asian Packages", icon: "📦" },
    { serviceTypeId: 2, serviceCode: "HOTEL", serviceName: "Hotels & Resorts", icon: "🏨" },
    { serviceTypeId: 3, serviceCode: "TOUR", serviceName: "Activities", icon: "🏄" },
    { serviceTypeId: 4, serviceCode: "TRANSFER", serviceName: "Transfers", icon: "🚗" },
    { serviceTypeId: 5, serviceCode: "FLIGHT", serviceName: "Flights", icon: "✈️" },
    { serviceTypeId: 6, serviceCode: "VISA", serviceName: "Visa Services", icon: "🛂" },
  ],
  mytravel: [
    { serviceTypeId: 1, serviceCode: "HOTEL", serviceName: "Hotel", icon: "🏨" },
    { serviceTypeId: 2, serviceCode: "TOUR", serviceName: "Tour", icon: "🎈" },
    { serviceTypeId: 3, serviceCode: "PACKAGE", serviceName: "Package", icon: "🏖️" },
    { serviceTypeId: 4, serviceCode: "FLIGHT", serviceName: "Flight", icon: "✈️" },
    { serviceTypeId: 5, serviceCode: "TRANSFER", serviceName: "Transfer", icon: "🚗" },
    { serviceTypeId: 6, serviceCode: "CARRENTAL", serviceName: "Car Rental", icon: "✨" },
    { serviceTypeId: 7, serviceCode: "BUILDPACKAGE", serviceName: "Build Package", icon: "🧳" },
    { serviceTypeId: 8, serviceCode: "FLIGHTHOTEL", serviceName: "Flight+Hotel", icon: "🎈" },
  ],
};

const GUJJU_DESTINATIONS = [
  {
    id: "dubai",
    title: "Dubai, UAE",
    subtitle: "Luxury Skyline & Desert Safari",
    rating: 4.9,
    price: "₹34,999",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    badge: "Bestseller",
  },
  {
    id: "maldives",
    title: "Maldives",
    subtitle: "Overwater Villas & Pristine Lagoons",
    rating: 5.0,
    price: "₹68,500",
    days: "4 Days / 3 Nights",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80",
    badge: "Top Rated",
  },
  {
    id: "kashmir",
    title: "Kashmir, India",
    subtitle: "Paradise On Earth & Dal Lake Shikara",
    rating: 4.8,
    price: "₹22,999",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
    badge: "Family Favorite",
  },
  {
    id: "bali",
    title: "Bali, Indonesia",
    subtitle: "Tropical Beaches, Temples & Waterfalls",
    rating: 4.9,
    price: "₹42,000",
    days: "7 Days / 6 Nights",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    badge: "Trending",
  },
  {
    id: "singapore",
    title: "Singapore",
    subtitle: "Marina Bay, Sentosa & Night Safari",
    rating: 4.8,
    price: "₹49,999",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    badge: "Popular",
  },
  {
    id: "kerala",
    title: "Kerala, India",
    subtitle: "Munnar Tea Hills & Alleppey Houseboat",
    rating: 4.9,
    price: "₹18,500",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80",
    badge: "Relaxing",
  },
];

const TRIPGO_DESTINATIONS = [
  {
    id: "bali",
    title: "Bali & Nusa Penida",
    subtitle: "Cliffside Temples, Private Villas & Surf",
    rating: 4.9,
    price: "$499",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    badge: "Curated Pick",
  },
  {
    id: "bangkok-phuket",
    title: "Bangkok & Phuket, Thailand",
    subtitle: "Grand Palace, Night Markets & Phi Phi Island",
    rating: 4.8,
    price: "$650",
    days: "7 Days / 6 Nights",
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80",
    badge: "Most Popular",
  },
  {
    id: "tokyo-kyoto",
    title: "Tokyo & Kyoto, Japan",
    subtitle: "Shinkansen, Historic Shrines & Cherry Blossoms",
    rating: 5.0,
    price: "$1,299",
    days: "8 Days / 7 Nights",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    badge: "Top Experience",
  },
  {
    id: "singapore",
    title: "Singapore City & Marina",
    subtitle: "Gardens by the Bay & Sentosa Island",
    rating: 4.8,
    price: "$780",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    badge: "City Break",
  },
  {
    id: "danang",
    title: "Da Nang & Hoi An, Vietnam",
    subtitle: "Golden Bridge, Lantern City & Marble Mountains",
    rating: 4.9,
    price: "$520",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
    badge: "Trending",
  },
  {
    id: "srilanka",
    title: "Sri Lanka Highlights",
    subtitle: "Sigiriya Rock, Tea Country & Mirissa Whales",
    rating: 4.9,
    price: "$680",
    days: "7 Days / 6 Nights",
    image: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=800&q=80",
    badge: "Scenic Escape",
  },
];

const TECHNO_DESTINATIONS = [
  {
    id: "dubai-b2b",
    title: "Dubai Corporate Hub",
    subtitle: "Wholesale Portfolio & Luxury Suites",
    rating: 4.9,
    price: "$120 / night",
    days: "Instant XML Confirmation",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    badge: "Wholesale Direct",
  },
  {
    id: "singapore-b2b",
    title: "Singapore Financial District",
    subtitle: "Direct DMC Net Rates & Transfers",
    rating: 4.8,
    price: "$145 / night",
    days: "Corporate B2B Rates",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    badge: "Verified Partner",
  },
  {
    id: "london-b2b",
    title: "London Central Hotels",
    subtitle: "Premier Business Properties & Apartments",
    rating: 4.9,
    price: "$180 / night",
    days: "Direct API Access",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    badge: "High Availability",
  },
  {
    id: "tokyo-b2b",
    title: "Tokyo Business Centers",
    subtitle: "Shinjuku & Ginza Direct Allocations",
    rating: 5.0,
    price: "$160 / night",
    days: "Multi-Currency Net",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    badge: "Live Inventory",
  },
  {
    id: "bangkok-b2b",
    title: "Bangkok Metro & Riverside",
    subtitle: "Competitive DMC Net Wholesale Rates",
    rating: 4.8,
    price: "$75 / night",
    days: "Instant Voucher",
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80",
    badge: "Best Net Margin",
  },
  {
    id: "newyork-b2b",
    title: "New York Manhattan Suites",
    subtitle: "Corporate Allotments & Group Rates",
    rating: 4.9,
    price: "$210 / night",
    days: "Real-time Connect",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    badge: "Premier Partner",
  },
];

interface BookedTripItem {
  id: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  travelers: number;
  paymentStatus?: string;
}

interface ModuleHeroScene {
  videoUrl: string;
  backupVideoUrl: string;
  underlayImage: string;
  title: string;
  accent: string;
  badge: string;
}

const GUJJU_MODULE_HERO_SCENES: Record<string, ModuleHeroScene> = {
  HOTEL: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupVideoUrl: "/videos/sea-island.mp4",
    underlayImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Verified Hotel Deals",
  },
  TOUR: {
    videoUrl: "/videos/desert-safari.mp4",
    backupVideoUrl: "/videos/world-landmarks.mp4",
    underlayImage: "/banners/activities-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Sightseeing & Desert Safaris",
  },
  PACKAGE: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupVideoUrl: "/videos/cappadocia-balloons.mp4",
    underlayImage: "/banners/packages-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Top Holiday Escapes",
  },
  ACTIVITY: {
    videoUrl: "/videos/desert-safari.mp4",
    backupVideoUrl: "/videos/world-landmarks.mp4",
    underlayImage: "/banners/activities-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Theme Parks & Tours",
  },
  FLIGHT: {
    videoUrl: "/videos/cappadocia-balloons.mp4",
    backupVideoUrl: "/videos/dubai-skyline.mp4",
    underlayImage: "/banners/flight-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Instant Airfare Assistance",
  },
  TRANSFER: {
    videoUrl: "/videos/dubai-skyline.mp4",
    backupVideoUrl: "/videos/desert-safari.mp4",
    underlayImage: "/banners/transfer-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Private Chauffeur Fleet",
  },
  VISA: {
    videoUrl: "/videos/world-landmarks.mp4",
    backupVideoUrl: "/videos/dubai-skyline.mp4",
    underlayImage: "/banners/visa-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Fast Document Assistance",
  },
  RESTAURANT: {
    videoUrl: "/videos/dubai-skyline.mp4",
    backupVideoUrl: "/videos/desert-safari.mp4",
    underlayImage: "/banners/restaurant-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Curated Indian Restaurants",
  },
  BUILDPACKAGE: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupVideoUrl: "/videos/cappadocia-balloons.mp4",
    underlayImage: "/banners/mice-packages.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Custom Holiday Builder",
  },
};

export default function HomePage() {
  const { branding, remoteConfig, config, contacts, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const router = useRouter();

  const brandNormalized = (branding.name || "").toLowerCase().replace(/[\s\-_]+/g, "");

  const activeBrandKey =
    brandKey ||
    (brandNormalized.includes("techno")
      ? "mytravel"
      : brandNormalized.includes("tripgo")
        ? "travelpro"
        : "wanderly");

  const resolvedPrimary =
    primaryColor ||
    branding.primaryColor ||
    (activeBrandKey === "travelpro"
      ? "#FF932C"
      : activeBrandKey === "mytravel"
        ? "#00aacf"
        : "#2882c5");

  const website = (remoteConfig?.website || {}) as Record<string, unknown>;
  const base =
    (typeof website.staticPath === "string" && website.staticPath.trim()) ||
    (typeof website.serviceImageCdnPath === "string" && website.serviceImageCdnPath.trim()) ||
    "https://d3bfv5x1dw8ekm.cloudfront.net/uploads/";

  // Service Modules from remoteConfig or brand-specific fallback
  const rawModules = useMemo(() => {
    // For wanderly (GujjuTours), ensure Tour is always present alongside the modules
    if (activeBrandKey === "wanderly") {
      const defaultList = BRAND_DEFAULT_MODULES.wanderly;
      if (Array.isArray(remoteConfig?.websiteModules) && remoteConfig.websiteModules.length > 0) {
        const remoteList = remoteConfig.websiteModules as ServiceModuleItem[];
        const hasTour = remoteList.some(
          (m) =>
            String(m.serviceName ?? m.name ?? "").toLowerCase() === "tour" ||
            (String(m.serviceCode ?? m.code ?? "").toUpperCase() === "TOUR" &&
              String(m.serviceName ?? m.name ?? "").toLowerCase() !== "activities")
        );
        if (hasTour) {
          return remoteList;
        }

        const merged: ServiceModuleItem[] = [];
        let tourInserted = false;
        for (const m of remoteList) {
          const codeUpper = String(m.serviceCode ?? m.code ?? "").toUpperCase();
          const nameLower = String(m.serviceName ?? m.name ?? "").toLowerCase();
          if (nameLower === "activities" && codeUpper === "TOUR") {
            merged.push({ ...m, serviceCode: "ACTIVITY", code: "ACTIVITY" });
          } else {
            merged.push(m);
          }
          if (codeUpper === "HOTEL" && !tourInserted) {
            merged.push({
              serviceTypeId: 2,
              serviceCode: "TOUR",
              code: "TOUR",
              serviceName: "Tour",
              name: "Tour",
              icon: "🧭",
            });
            tourInserted = true;
          }
        }
        if (!tourInserted) {
          merged.splice(1, 0, {
            serviceTypeId: 2,
            serviceCode: "TOUR",
            code: "TOUR",
            serviceName: "Tour",
            name: "Tour",
            icon: "/tour.svg",
            serviceIcon: "/tour.svg",
          });
        }
        return merged;
      }
      return defaultList;
    }

    return (
      Array.isArray(remoteConfig?.websiteModules) && remoteConfig.websiteModules.length > 0
        ? remoteConfig.websiteModules
        : Array.isArray(branding.modules) && branding.modules.length > 0
          ? branding.modules
          : BRAND_DEFAULT_MODULES[activeBrandKey] || BRAND_DEFAULT_MODULES.wanderly
    ) as ServiceModuleItem[];
  }, [remoteConfig?.websiteModules, branding.modules, activeBrandKey]);

  const modulesList = rawModules.filter(
    (m) => Boolean(m.serviceCode || m.code || m.serviceName || m.name)
  );

  const [activeTab, setActiveTab] = useState<string>("HOTEL");

  useEffect(() => {
    if (modulesList.length > 0) {
      const exists = modulesList.some(
        (m) => String(m.serviceCode ?? m.code ?? "").toUpperCase() === activeTab
      );
      if (!exists) {
        const firstCode = String(modulesList[0].serviceCode ?? modulesList[0].code ?? "").toUpperCase();
        if (firstCode) setActiveTab(firstCode);
      }
    }
  }, [modulesList, activeTab]);

  const [userTrips, setUserTrips] = useState<BookedTripItem[]>([]);
  const [loadingUserTrips, setLoadingUserTrips] = useState(false);

  useEffect(() => {
    if (!user) {
      setUserTrips([]);
      return;
    }
    let isMounted = true;
    setLoadingUserTrips(true);
    getTrips<BookedTripItem[]>()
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
  }, [user, activeTab]);


  // Search State
  const [destination, setDestination] = useState<string>("");
  const [nationality, setNationality] = useState<string>("India");
  const [checkInDate] = useState<string>("2026-10-01");
  const [checkOutDate] = useState<string>("2026-10-06");
  const [guestRooms, setGuestRooms] = useState<string>("2 Guests, 1 Room");
  const [selectedStar, setSelectedStar] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("Hotel");
  const [selectedStyle, setSelectedStyle] = useState<string>("All");

  // Dynamic module-specific inputs
  const [originCity, setOriginCity] = useState<string>("Mumbai (BOM)");
  const [toCity, setToCity] = useState<string>("Dubai (DXB)");
  const [travelersClass, setTravelersClass] = useState<string>("1 Adult, Economy");
  const [pickupLocation, setPickupLocation] = useState<string>("Dubai Airport (DXB)");
  const [dropoffLocation, setDropoffLocation] = useState<string>("Downtown Hotel");
  const [pickupTime, setPickupTime] = useState<string>("10:00 AM");
  const [vehicleClass, setVehicleClass] = useState<string>("Toyota Innova (4-6 Pax)");
  const [tourType, setTourType] = useState<string>("All Activities");
  const [visaCountry, setVisaCountry] = useState<string>("Dubai / UAE");
  const [visaType, setVisaType] = useState<string>("30-Day Express Tourist");
  const [cuisineType, setCuisineType] = useState<string>("Jain & Pure Veg Care");
  const [diningTime, setDiningTime] = useState<string>("Tonight at 8:00 PM");
  const [partySize, setPartySize] = useState<string>("2 Guests");

  // Live feedback & search states
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [bookingToast, setBookingToast] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const tabsScrollRef = useRef<HTMLDivElement>(null);

  // Running Multi-Destination World Travel Video Hero for GujjuTours (Continuous cross-dissolving playback)
  const [videoSlotIndex, setVideoSlotIndex] = useState(0);
  const [activeSlot, setActiveSlot] = useState<"A" | "B">("A");
  const [slotASrc, setSlotASrc] = useState(TRAVEL_HERO_VIDEOS[0]?.videoUrl || "/videos/sea-island.mp4");
  const [slotBSrc, setSlotBSrc] = useState(TRAVEL_HERO_VIDEOS[1]?.videoUrl || "/videos/dubai-skyline.mp4");
  const [isSlotAPlaying, setIsSlotAPlaying] = useState(false);
  const [isSlotBPlaying, setIsSlotBPlaying] = useState(false);
  const videoRefA = useRef<HTMLVideoElement>(null);
  const videoRefB = useRef<HTMLVideoElement>(null);

  // Auto-advance with smooth cross-dissolve across world travel destinations (No unmounting, No photo lag)
  useEffect(() => {
    if (activeBrandKey !== "wanderly") return;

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
  }, [activeBrandKey, activeSlot, videoSlotIndex]);

  // Current active module scene for GujjuTours
  const currentModuleScene = useMemo(() => {
    return GUJJU_MODULE_HERO_SCENES[activeTab.toUpperCase()] || GUJJU_MODULE_HERO_SCENES.HOTEL;
  }, [activeTab]);

  // Immediate module background switch when user clicks ANY module tab (Hotels, Tour, Packages, Flight, etc.)
  useEffect(() => {
    if (activeBrandKey !== "wanderly") return;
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
  }, [activeTab, activeBrandKey]);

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
        (tabUpper.includes("TRANSFER") && (codeUpper.includes("TRANSFER") || codeUpper.includes("CARRENTAL"))) ||
        (tabUpper.includes("VISA") && codeUpper.includes("VISA")) ||
        (tabUpper.includes("RESTAURANT") && codeUpper.includes("RESTAURANT")) ||
        (tabUpper.includes("BUILDPACKAGE") && codeUpper.includes("BUILDPACKAGE"));

      if (!matchesModule) return false;

      // Brand isolation
      if (item.brandKey !== "all") {
        if (activeBrandKey === "wanderly" && item.brandKey !== "wanderly") return false;
        if (activeBrandKey === "travelpro" && item.brandKey !== "travelpro") return false;
        if (activeBrandKey === "mytravel" && item.brandKey !== "mytravel") return false;
      }

      // Query filter
      const queryTarget = activeTab.includes("FLIGHT") ? toCity : destination;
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
      if (selectedStar !== "All" && item.starRating) {
        if (item.starRating !== selectedStar) return false;
      }

      // Category filter
      if (selectedCategory && selectedCategory !== "All" && selectedCategory !== "All Grades" && item.category) {
        if (!item.category.toLowerCase().includes(selectedCategory.toLowerCase())) return false;
      }

      return true;
    });
  }, [activeTab, activeBrandKey, destination, toCity, selectedStar, selectedCategory]);

  const featuredIds = useMemo(() => {
    return new Set([
      "hotel-al-khoory-dubai", "hotel-intercon-marina", "hotel-nh-palm", "hotel-millennium-mirdif", "hotel-millennium-marina",
      "act-dubai-desert-safari", "act-burj-khalifa-top", "act-dubai-frame",
      "act-universal-studios-sg", "act-gardens-bay", "act-singapore-night-safari",
      "act-bali-nusa-snorkeling", "act-bali-swing-ubud", "act-mount-batur-trek",
      "tour-dubai-grand", "tour-maldives-paradise", "tour-kashmir-paradise", "tour-santorini-aegean",
      "rest-rasoi-ghar-dubai", "rest-atithi-dubai", "rest-rajdhani-dubai", "rest-maharaja-bhog", "rest-saravanaa-dubai"
    ]);
  }, []);

  const displayInventory = useMemo(() => {
    if (activeBrandKey === "wanderly") {
      return filteredDemoItems.filter((item) => !featuredIds.has(item.id));
    }
    return filteredDemoItems;
  }, [filteredDemoItems, activeBrandKey, featuredIds]);

  // Featured Destinations from API
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [destLoading, setDestLoading] = useState(true);
  const [destError, setDestError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setDestLoading(true);
    setDestError(null);
    getDestinations()
      .then((data) => {
        if (isMounted) {
          setFeaturedDestinations(data.slice(0, 6));
          setDestLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setDestError(err instanceof Error ? err.message : "Failed to load destinations");
          setDestLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeBrandKey]);

  // WhatsApp Contact Phone
  const rawPhone = contacts.phones[0]?.value || branding.phone || "+91 9875095616";
  const cleanPhone = rawPhone.replace(/[^\d]/g, "") || "919875095616";

  // Distinct brand hero configurations
  const heroContent = {
    wanderly: {
      badge: "Top Holiday Escapes",
      title: "Explore more. Worry less.",
      accent: "Travel With Confidence",
      subtitle:
        "Handcrafted holiday packages, best hotel rates, seamless visa services, and 24/7 on-ground assistance for unforgettable memories.",
      bgImage:
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2000&q=80",
      destinations: GUJJU_DESTINATIONS,
      searchTitle: "Where are you going?",
      searchPlaceholder: "Search Goa, Dubai, Maldives, Kashmir...",
      ctaLabel: "Explore Packages",
      perks: [
        { icon: "🛡️", title: "Best Price Guarantee", desc: "Unbeatable rates directly from local operators" },
        { icon: "📞", title: "24/7 Dedicated Support", desc: "Assistance at every step of your journey" },
        { icon: "🍲", title: "Jain & Veg Meals Care", desc: "Special dietary arrangements across tours" },
        { icon: "⚡", title: "Instant Confirmation", desc: "Fast, hassle-free booking vouchers" },
      ],
    },
    travelpro: {
      badge: "Curated Journeys Across Asia",
      title: "Explore Asia with Confidence.",
      accent: "Authentic Asian Escapes",
      subtitle:
        "Curated itineraries across Thailand, Bali, Japan, Vietnam, and Singapore with local insider guides and complete booking flexibility.",
      bgImage:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80",
      destinations: TRIPGO_DESTINATIONS,
      searchTitle: "Where in Asia?",
      searchPlaceholder: "Search Bali, Bangkok, Tokyo, Da Nang...",
      ctaLabel: "Explore Asia",
      perks: [
        { icon: "⛩️", title: "Local Insider Guides", desc: "Authentic cultural connections & trusted routes" },
        { icon: "🌴", title: "Curated Itineraries", desc: "Handpicked tropical resorts & boutique stays" },
        { icon: "🧭", title: "Flexible Planning", desc: "Customized schedules that suit your personal pace" },
        { icon: "📱", title: "24/7 Asia Concierge", desc: "English-speaking support throughout your trip" },
      ],
    },
    mytravel: {
      badge: "Global B2B Travel Platform & Technology",
      title: "Powering Global Travel Distribution.",
      accent: "B2B Wholesale Travel Engine",
      subtitle:
        "Advanced booking engines connecting wholesale hotel inventory, global flight feeds, and real-time XML/API solutions for travel professionals.",
      bgImage:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80",
      destinations: TECHNO_DESTINATIONS,
      searchTitle: "Search Global Inventory",
      searchPlaceholder: "Search city, hotel code, or airport...",
      ctaLabel: "Search Inventory",
      perks: [
        { icon: "🌐", title: "Global Wholesale Feeds", desc: "500,000+ properties with direct net contracting" },
        { icon: "⚡", title: "Real-Time XML / API", desc: "Lightning fast integration with robust uptime" },
        { icon: "💳", title: "Multi-Currency Net Rates", desc: "Flexible settlement in USD, EUR, AED, and more" },
        { icon: "💼", title: "Corporate Desk", desc: "Dedicated account managers for enterprise partners" },
      ],
    },
  }[activeBrandKey] || {
    badge: "Top Holiday Escapes",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "Handcrafted holiday packages and best hotel rates for unforgettable memories.",
    bgImage: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2000&q=80",
    destinations: GUJJU_DESTINATIONS,
    searchTitle: "Where are you going?",
    searchPlaceholder: "Search destination...",
    ctaLabel: "Search",
    perks: [],
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-50 font-body text-slate-900">
      {/* ========================================================
          1) BRAND-SPECIFIC HERO SECTION
          ======================================================== */}
      <section className="relative w-full overflow-hidden bg-slate-900">
        {/* Background Layer: Real Running Multi-Destination World Travel Clip Sequence for GujjuTours */}
        {activeBrandKey === "wanderly" ? (
          <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900">
            {/* Underlay vivid module-specific scenery - guarantees NO BLACK SCREEN under any condition */}
            <img
              key={`underlay-${currentModuleScene.underlayImage}`}
              src={currentModuleScene.underlayImage}
              alt={currentModuleScene.accent}
              onError={(e) => {
                e.currentTarget.src = "/banners/hotel-search.webp";
              }}
              className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.92] transition-opacity duration-700"
            />

            {/* Live Video Clip: Plays seamlessly over underlay without any black screen */}
            <video
              key={`video-${currentModuleScene.videoUrl}`}
              autoPlay
              muted
              loop
              playsInline
              // @ts-ignore
              webkit-playsinline="true"
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover object-center brightness-[0.95] transition-opacity duration-700"
              onCanPlay={(e) => {
                e.currentTarget.muted = true;
                const p = e.currentTarget.play();
                if (p !== undefined) p.catch(() => {});
              }}
            >
              <source src={currentModuleScene.videoUrl} type="video/mp4" />
              {currentModuleScene.backupVideoUrl && (
                <source src={currentModuleScene.backupVideoUrl} type="video/mp4" />
              )}
            </video>

            {/* Ambient vignette and readable gradient overlay matching GujjuTours */}
            <div className="pointer-events-none absolute bottom-0 z-10 h-20 w-full bg-gradient-to-t from-black/50 to-transparent sm:hidden" />
            <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/35 via-transparent to-black/55 pointer-events-none" />
          </div>
        ) : (
          <div className="absolute inset-0 z-0">
            <img
              src={heroContent.bgImage}
              alt={`${branding.name} Hero`}
              className="h-full w-full object-cover object-center brightness-[0.82] transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/75" />
          </div>
        )}

        {/* Hero Text - Medium Size, Left-aligned for GujjuTours */}
        <div
          className={`relative z-10 mx-auto flex max-w-6xl flex-col px-6 sm:px-8 md:px-10 text-white ${
            activeBrandKey === "wanderly"
              ? "min-h-[260px] sm:min-h-[300px] md:min-h-[350px] items-start justify-end pt-8 pb-24 sm:pb-28 md:pb-32 text-left"
              : "min-h-[340px] sm:min-h-[400px] md:min-h-[440px] items-center justify-center pt-10 pb-20 sm:pt-14 sm:pb-28 text-center"
          }`}
        >
          {activeBrandKey !== "wanderly" && (
            <span
              className="inline-block rounded-full px-3 py-1 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-bold uppercase tracking-widest backdrop-blur-md mb-2 sm:mb-3"
              style={{
                backgroundColor: `${resolvedPrimary}33`,
                color: resolvedPrimary === "#2882c5" ? "#60a5fa" : resolvedPrimary,
                border: `1px solid ${resolvedPrimary}55`,
              }}
            >
              {heroContent.badge}
            </span>
          )}

          <h1
            className={`font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
              activeBrandKey === "wanderly"
                ? "text-xl sm:text-2xl md:text-3xl text-left"
                : "text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-center"
            }`}
          >
            {activeBrandKey === "wanderly" ? "Explore more. Worry less." : heroContent.title}
          </h1>
          <p
            className={`mt-1 sm:mt-1.5 font-black drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
              activeBrandKey === "wanderly"
                ? "text-lg sm:text-xl md:text-2xl text-left"
                : "text-xl sm:text-3xl md:text-4xl lg:text-5xl text-center"
            }`}
            style={{
              color:
                activeBrandKey === "travelpro"
                  ? "#FFB067"
                  : activeBrandKey === "mytravel"
                    ? "#38bdf8"
                    : "#f59e0b",
            }}
          >
            {activeBrandKey === "wanderly" ? "Travel With Confidence" : heroContent.accent}
          </p>
          {activeBrandKey !== "wanderly" && heroContent.subtitle && (
            <p className="mt-3 sm:mt-4 max-w-2xl text-xs sm:text-base text-slate-200 drop-shadow">
              {heroContent.subtitle}
            </p>
          )}
        </div>
      </section>

      {/* ========================================================
          2) SEARCH CARD (Overlapping Bottom of Hero)
          ======================================================== */}
      <section className="relative z-30 mx-auto -mt-16 sm:-mt-20 md:-mt-24 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl md:rounded-3xl border border-slate-100/90 bg-white p-4 sm:p-7 shadow-2xl backdrop-blur-md">
          {/* Service Tabs Row from websiteModules with Scroll Controls */}
          <div className="relative flex items-center border-b border-slate-100 pb-2">
            <button
              type="button"
              onClick={() => tabsScrollRef.current?.scrollBy({ left: -200, behavior: "smooth" })}
              className="flex shrink-0 items-center justify-center h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors mr-1 sm:mr-2 shadow-sm text-xs"
              aria-label="Scroll left"
            >
              ◀
            </button>

            <div
              ref={tabsScrollRef}
              className="no-scrollbar flex items-center gap-1.5 sm:gap-2 overflow-x-auto -mx-1 px-1 flex-1 scroll-smooth"
            >
              {modulesList.map((m, index) => {
                const code = String(m.serviceCode ?? m.code ?? "").toUpperCase();
                const serviceName = String(m.serviceName ?? m.name ?? "Service");
                const rawIcon = m.serviceIcon || (typeof m.icon === "string" && (m.icon.includes("/") || m.icon.endsWith(".svg")) ? m.icon : undefined);
                const effectiveIcon = code === "TOUR" ? (rawIcon || "/tour.svg") : rawIcon;
                const iconUrl = effectiveIcon
                  ? (effectiveIcon.startsWith("http") || effectiveIcon.startsWith("/")
                      ? effectiveIcon
                      : `${base.replace(/\/?$/, "/")}${effectiveIcon.replace(/^\//, "")}`)
                  : null;
                const isActive = activeTab === code;

                return (
                  <button
                    key={`module-${index}-${m.serviceTypeId ?? m.serviceCode}`}
                    type="button"
                    onClick={() => {
                      setActiveTab(code);
                      setIsSearching(true);
                      setTimeout(() => setIsSearching(false), 250);
                    }}
                    className={`flex shrink-0 min-h-10 items-center gap-1.5 sm:gap-2 rounded-full px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? "text-white shadow-md"
                        : "bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50"
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: resolvedPrimary }
                        : undefined
                    }
                  >
                    {iconUrl ? (
                      <img
                        src={iconUrl}
                        alt={serviceName}
                        className={`h-4 w-4 sm:h-5 sm:w-5 object-contain ${isActive ? "brightness-0 invert" : ""}`}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const fallback = e.currentTarget.parentElement?.querySelector(".tab-fallback-emoji");
                          if (fallback) (fallback as HTMLElement).style.display = "inline-block";
                        }}
                      />
                    ) : null}
                    <span className={`tab-fallback-emoji text-sm sm:text-base ${iconUrl ? "hidden" : ""}`}>
                      {code === "TOUR" ? (
                        <svg className={`h-4 w-4 sm:h-5 sm:w-5 inline-block ${isActive ? "brightness-0 invert" : ""}`} viewBox="0 0 24 24" fill="none">
                          <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20.2C7.47 20.2 3.8 16.53 3.8 12C3.8 7.47 7.47 3.8 12 3.8C16.53 3.8 20.2 7.47 20.2 12C20.2 16.53 16.53 20.2 12 20.2Z" fill="#2882C4"/>
                          <path d="M11.2 3.8H12.8V6H11.2V3.8ZM11.2 18H12.8V20.2H11.2V18ZM3.8 11.2H6V12.8H3.8V11.2ZM18 11.2H20.2V12.8H18V11.2Z" fill="#2882C4"/>
                          <path d="M12 7L14 11.5L12 12L10 11.5L12 7Z" fill="#2882C4"/>
                          <path d="M12 17L14 12.5L12 12L10 12.5L12 17Z" fill="#2882C4"/>
                          <path d="M17 12L12.5 10L12 12L12.5 14L17 12Z" fill="#2882C4"/>
                          <path d="M7 12L11.5 10L12 12L11.5 14L7 12Z" fill="#2882C4"/>
                          <circle cx="12" cy="12" r="1.6" fill="#2882C4"/>
                        </svg>
                      ) : (
                        DEFAULT_ICONS[code] || (typeof m.icon === "string" && m.icon.length <= 4 ? m.icon : "✨")
                      )}
                    </span>
                    <span>{serviceName}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => tabsScrollRef.current?.scrollBy({ left: 200, behavior: "smooth" })}
              className="flex shrink-0 items-center justify-center h-8 w-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors ml-1 sm:ml-2 shadow-sm text-xs"
              aria-label="Scroll right"
            >
              ▶
            </button>
          </div>

          {/* Dynamic Module-Specific Search Fields */}
          {activeTab.includes("FLIGHT") ? (
            /* --- FLIGHT SEARCH FIELDS --- */
            <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  From (Origin)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🛫</span>
                  <input
                    type="text"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    placeholder="Departure city or airport..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  To (Destination)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🛬</span>
                  <input
                    type="text"
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    placeholder="Arrival city or airport..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Departure / Return
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📅</span>
                  <input
                    type="text"
                    value={`${checkInDate} - ${checkOutDate}`}
                    readOnly
                    className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Travelers & Class
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">👤</span>
                  <select
                    value={travelersClass}
                    onChange={(e) => setTravelersClass(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="1 Adult, Economy">1 Adult, Economy</option>
                    <option value="2 Adults, Economy">2 Adults, Economy</option>
                    <option value="2 Adults, Business">2 Adults, Business</option>
                    <option value="Family, Economy">Family (2 Adults, 2 Kids)</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (activeBrandKey === "wanderly") {
                      router.push(`/flights?origin=${encodeURIComponent(originCity)}&destination=${encodeURIComponent(toCity)}`);
                    } else {
                      setIsSearching(true);
                      setTimeout(() => {
                        setIsSearching(false);
                        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }, 300);
                    }
                  }}
                  className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>Search Flights</span>
                </button>
              </div>
            </div>
          ) : activeTab.includes("TRANSFER") || activeTab.includes("CARRENTAL") ? (
            /* --- TRANSFERS & CAR RENTAL SEARCH FIELDS --- */
            <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Pickup Point
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📍</span>
                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder="Airport or hotel address..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Drop-off Point
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🏁</span>
                  <input
                    type="text"
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    placeholder="Hotel, resort or city..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Date & Time
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">⏰</span>
                  <input
                    type="text"
                    value={`2026-10-01 at ${pickupTime}`}
                    readOnly
                    className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Vehicle Category
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🚗</span>
                  <select
                    value={vehicleClass}
                    onChange={(e) => setVehicleClass(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="Toyota Innova (4-6 Pax)">Toyota Innova (4-6 Pax)</option>
                    <option value="Executive Sedan (1-3 Pax)">Executive Sedan (1-3 Pax)</option>
                    <option value="Luxury Mercedes">Luxury VIP Mercedes</option>
                    <option value="Group Bus (35 Pax)">35-Seat Tourist Bus</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (activeBrandKey === "wanderly") {
                      router.push("/transfers");
                    } else {
                      setIsSearching(true);
                      setTimeout(() => {
                        setIsSearching(false);
                        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }, 300);
                    }
                  }}
                  className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>Search Transfers</span>
                </button>
              </div>
            </div>
          ) : activeTab.includes("TOUR") || activeTab.includes("ACTIVITY") ? (
            /* --- ACTIVITIES & TOURS SEARCH FIELDS --- */
            <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Destination
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📍</span>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Search Dubai, Bali, Singapore..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {activeTab.includes("TOUR") ? "Tour Style" : "Activity Style"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 flex items-center justify-center text-slate-400">
                    {activeTab.includes("TOUR") ? (
                      <img src="/tour.svg" alt="Tour" className="h-4 w-4 object-contain opacity-50" />
                    ) : (
                      "🧗"
                    )}
                  </span>
                  <select
                    value={tourType}
                    onChange={(e) => setTourType(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    {activeTab.includes("TOUR") ? (
                      <>
                        <option value="All Activities">All Tours</option>
                        <option value="Sightseeing & Heritage">Sightseeing & Heritage</option>
                        <option value="Desert Safari & Camp">Desert Safari & Camp</option>
                        <option value="Island & Speedboat">Island & Speedboat</option>
                        <option value="Private Guided Tour">Private Guided Tour</option>
                      </>
                    ) : (
                      <>
                        <option value="All Activities">All Activities</option>
                        <option value="Desert Safari & Dunes">Desert Safari & Dunes</option>
                        <option value="Water Sports & Snorkeling">Water Sports & Snorkeling</option>
                        <option value="Theme Parks & Passes">Theme Parks & Passes</option>
                        <option value="Heritage & Culture">Heritage & Culture</option>
                      </>
                    )}
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {activeTab.includes("TOUR") ? "Tour Date" : "Activity Date"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📅</span>
                  <input
                    type="text"
                    value="2026-10-02"
                    readOnly
                    className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {activeTab.includes("TOUR") ? "Travelers" : "Participants"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">👥</span>
                  <select
                    value={guestRooms}
                    onChange={(e) => setGuestRooms(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="2 Guests, 1 Room">2 Participants</option>
                    <option value="1 Guest, 1 Room">1 Participant</option>
                    <option value="4 Guests, 2 Rooms">Family (4 Participants)</option>
                    <option value="Group 10+">Group (10+ Participants)</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (activeBrandKey === "wanderly") {
                      router.push(`/tours${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    } else {
                      setIsSearching(true);
                      setTimeout(() => {
                        setIsSearching(false);
                        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }, 300);
                    }
                  }}
                  className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>{activeTab.includes("TOUR") ? "Search Tours" : "Search Activities"}</span>
                </button>
                {activeTab.includes("TOUR") && (
                  <Link
                    href={`/trips/create${destination ? `?destinationId=${encodeURIComponent(destination)}` : ""}`}
                    className="flex min-h-9 h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-white transition-all shadow hover:shadow-md hover:scale-[1.02] bg-emerald-600 hover:bg-emerald-700"
                  >
                    <span>➕</span> Plan Custom Tour
                  </Link>
                )}
              </div>
            </div>
          ) : activeTab.includes("VISA") ? (
            /* --- VISA SERVICES SEARCH FIELDS --- */
            <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Country of Travel
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🛂</span>
                  <input
                    type="text"
                    value={visaCountry}
                    onChange={(e) => setVisaCountry(e.target.value)}
                    placeholder="UAE, Singapore, Thailand..."
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Citizen of (Passport)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">🌐</span>
                  <select
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="India">India (IN)</option>
                    <option value="United Arab Emirates">UAE (AE)</option>
                    <option value="United States">United States (US)</option>
                    <option value="United Kingdom">United Kingdom (UK)</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Travel Date
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📅</span>
                  <input
                    type="text"
                    value="2026-10-15"
                    readOnly
                    className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Visa Category
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">📋</span>
                  <select
                    value={visaType}
                    onChange={(e) => setVisaType(e.target.value)}
                    className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                  >
                    <option value="30-Day Express Tourist">30-Day Express Tourist (48h)</option>
                    <option value="60-Day Multiple Entry">60-Day Multiple Entry</option>
                    <option value="Transit Visa">Transit Visa (96h)</option>
                    <option value="Business Investor">Business / Commercial Visa</option>
                  </select>
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (activeBrandKey === "wanderly") {
                      router.push("/visas");
                    } else {
                      setIsSearching(true);
                      setTimeout(() => {
                        setIsSearching(false);
                        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }, 300);
                    }
                  }}
                  className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <span>Check Visa</span>
                </button>
              </div>
            </div>
          ) : (
            /* --- DEFAULT (HOTELS / PACKAGES / BUILDPACKAGE / FLIGHT+HOTEL) --- */
            <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* 1. Destination */}
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Destination
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder={
                      activeTab.includes("PACKAGE")
                        ? "Search Goa, Dubai, Bali, Thailand..."
                        : heroContent.searchPlaceholder
                    }
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 placeholder-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-1"
                  />
                </div>
              </div>

              {/* 2. Brand Context (Nationality / Departure City / Rate Type) */}
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {activeBrandKey === "mytravel"
                    ? "Rate Type"
                    : activeBrandKey === "travelpro"
                      ? "Departure City"
                      : "Nationality"}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </span>
                  {activeBrandKey === "mytravel" ? (
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                    >
                      <option value="B2B Wholesale">B2B Wholesale Net</option>
                      <option value="Direct Contract">Direct Contract</option>
                      <option value="Corporate Net">Corporate Account</option>
                      <option value="XML API Feed">XML API Feed</option>
                    </select>
                  ) : activeBrandKey === "travelpro" ? (
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                    >
                      <option value="Surat, IN">Surat, IN</option>
                      <option value="Mumbai, IN">Mumbai, IN</option>
                      <option value="Delhi, IN">Delhi, IN</option>
                      <option value="Bangkok, TH">Bangkok, TH</option>
                      <option value="Singapore, SG">Singapore, SG</option>
                      <option value="Bali, ID">Bali, ID</option>
                    </select>
                  ) : (
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                    >
                      <option value="India">India (IN)</option>
                      <option value="United Arab Emirates">UAE (AE)</option>
                      <option value="United States">United States (US)</option>
                      <option value="United Kingdom">United Kingdom (UK)</option>
                      <option value="Singapore">Singapore (SG)</option>
                    </select>
                  )}
                  <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                </div>
              </div>

              {/* 3. Dates */}
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Check-In / Out
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={`${checkInDate} - ${checkOutDate}`}
                    readOnly
                    className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 4. Guests & Rooms */}
              <div className="flex flex-col">
                <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Guests & Rooms
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={guestRooms}
                    onChange={(e) => setGuestRooms(e.target.value)}
                    className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* 5. Primary Search Button */}
              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (activeBrandKey === "wanderly") {
                      if (activeTab.includes("PACKAGE")) {
                        router.push(`/packages${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                      } else {
                        router.push(`/hotels${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                      }
                    } else {
                      setIsSearching(true);
                      setTimeout(() => {
                        setIsSearching(false);
                        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }, 300);
                    }
                  }}
                  className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <span>{isSearching ? "Searching..." : "Search"}</span>
                </button>
              </div>
            </div>
          )}

          {/* Contextual Filter Row (Matching User Screenshots Exactly) */}
          {activeBrandKey === "mytravel" ? (
            /* Screenshot 3: Technoheaven Hotel Category */
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-slate-600 mr-1">Hotel Category:</span>
                {["All Grades", "5-Star Luxury", "4-Star Business", "Resort Portfolio", "Boutique Corporate"].map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={`cat-${cat}`}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                        isActive
                          ? "text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                      style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Screenshot 1 & 2: TripGoAsia and GujjuTours (Star Rating + Category) */
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
              {/* Star Rating Selection */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-slate-600 mr-1">Star Rating:</span>
                {["All", "1★", "2★", "3★", "4★", "5★"].map((star) => {
                  const isStarActive = selectedStar === star;
                  return (
                    <button
                      key={`star-${star}`}
                      type="button"
                      onClick={() => setSelectedStar(star)}
                      className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                        isStarActive
                          ? "text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                      style={isStarActive ? { backgroundColor: resolvedPrimary } : undefined}
                    >
                      {star}
                    </button>
                  );
                })}
              </div>

              {/* Property Categories */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="font-bold text-slate-600 mr-1">Category:</span>
                {["Hotel", "Aparthotel", "Apartment", "Hostel", "Villa"].map((cat) => {
                  const isCatActive = selectedCategory === cat;
                  return (
                    <button
                      key={`cat-${cat}`}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-full border px-2.5 py-1 font-semibold transition-all ${
                        isCatActive
                          ? "border-2 shadow-sm font-bold"
                          : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                      style={
                        isCatActive
                          ? { borderColor: resolvedPrimary, color: resolvedPrimary, backgroundColor: `${resolvedPrimary}11` }
                          : undefined
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Toast Notification Banner */}
          {bookingToast && (
            <div className="mt-4 rounded-xl bg-emerald-500 text-white p-3 text-xs sm:text-sm font-bold flex items-center justify-between shadow-lg animate-fade-in">
              <span>{bookingToast}</span>
              <button
                type="button"
                onClick={() => setBookingToast(null)}
                className="text-white hover:opacity-80 ml-4 font-black"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================
          3) GUJJUTOURS THEMED LANDING CONTENT (Clean, outside search card)
          ======================================================== */}
      {activeBrandKey === "wanderly" && (
        <section className="mx-auto mt-8 sm:mt-10 max-w-6xl px-4 sm:px-6 space-y-10">
          {/* GujjuTours Trips Hub for Tour */}
          {activeTab === "TOUR" && (
            <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50/70 via-white to-blue-50/70 p-4 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <img src="/tour.svg" alt="Tour" className="h-5 w-5 object-contain" />
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                      GujjuTours Trips & Custom Itinerary Hub
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage your booked trips, explore signature tour itineraries, or customize your dream holiday.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/trips/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:scale-105"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>➕</span> Plan Custom Tour
                  </Link>
                  <Link
                    href="/trips"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                  >
                    <span>🧳</span> View All Trips {userTrips.length > 0 ? `(${userTrips.length})` : ""}
                  </Link>
                </div>
              </div>

              {/* Booked trips preview */}
              {user ? (
                userTrips.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {userTrips.slice(0, 3).map((trip) => (
                      <Link
                        key={trip.id}
                        href={`/trips/${trip.id}`}
                        className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-sky-300 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-sm text-slate-900 group-hover:text-blue-600 truncate">
                              📍 {trip.destinationName}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                trip.paymentStatus === "paid"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {trip.paymentStatus === "paid" ? "Paid" : "Pending"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono">
                            {trip.startDate?.slice(0, 10)} → {trip.endDate?.slice(0, 10)}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            👥 {trip.travelers} traveler{trip.travelers > 1 ? "s" : ""}
                          </p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                          <span>View Itinerary</span>
                          <span>→</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-dashed border-slate-200 bg-white/60 p-3.5">
                    <div className="text-xs text-slate-600">
                      <span className="font-bold text-slate-800">No active trips yet!</span> Build your customized itinerary or pick one of our signature tours below.
                    </div>
                    <Link
                      href="/trips/create"
                      className="shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg text-white shadow-sm"
                      style={{ backgroundColor: resolvedPrimary }}
                    >
                      Create First Trip →
                    </Link>
                  </div>
                )
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/80 p-3.5">
                  <div className="text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Have an existing tour booking with us?</span> Sign in to access your itinerary, invoices, and vouchers.
                  </div>
                  <Link
                    href="/login"
                    className="shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    Sign In to View Trips →
                  </Link>
                </div>
              )}
            </div>
          )}

          <GujjuModuleSections
            activeTab={activeTab}
            resolvedPrimary={resolvedPrimary}
            demoItems={MODULE_DEMO_ITEMS}
            userTrips={userTrips}
            loadingUserTrips={loadingUserTrips}
            user={user}
            onSelectCityFilter={(city) => {
              setDestination(city);
              router.push(`/hotels?destination=${encodeURIComponent(city)}`);
            }}
            onBookNow={(item) => {
              if (activeTab === "TOUR") {
                const destParam = item.destinationCity?.toLowerCase() || item.id;
                router.push(`/trips/create?destinationId=${encodeURIComponent(destParam)}&destinationName=${encodeURIComponent(item.title)}`);
              } else {
                setBookingToast(`✓ Selected ${item.title} (${item.price} ${item.unit})! Added to your booking session.`);
                setTimeout(() => setBookingToast(null), 4000);
              }
            }}
          />
        </section>
      )}

      {/* ========================================================
          4) LIVE AVAILABLE INVENTORY (Only for Non-Gujju Brands)
          ======================================================== */}
      {activeBrandKey !== "wanderly" && (
        <section ref={resultsRef} className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-800 uppercase tracking-wider">
                  {destination.trim() ? `Search Results for "${destination}"` : `Live Available ${activeTab} Inventory`}
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                Found {displayInventory.length} matching options
              </span>
            </div>

            {displayInventory.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
                <p className="text-sm font-bold text-slate-700">No inventory found for your current search criteria.</p>
                <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting &quot;All&quot; in filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setDestination("");
                    setToCity("");
                    setSelectedStar("All");
                    setSelectedCategory("Hotel");
                  }}
                  className="mt-3 text-xs font-bold px-3 py-1.5 rounded-lg text-white"
                  style={{ backgroundColor: resolvedPrimary }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayInventory.map((item) => (
                  <div
                    key={item.id}
                    className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {item.badge && (
                        <span
                          className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-md uppercase tracking-wider"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          {item.badge}
                        </span>
                      )}
                      <span className="absolute top-2.5 right-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-black text-amber-600 shadow">
                        ★ {item.rating}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-1">
                          <span>📍</span>
                          <span className="truncate">{item.location}</span>
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.subtitle}</p>

                        <div className="mt-3 flex flex-wrap gap-1">
                          {item.features.slice(0, 3).map((f, i) => (
                            <span
                              key={i}
                              className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                            >
                              ✓ {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                            Starting from
                          </span>
                          <span className="text-base sm:text-lg font-black text-slate-900">
                            {item.price}{" "}
                            <span className="text-[11px] font-normal text-slate-500">/{item.unit}</span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (activeTab.includes("TOUR") || activeTab.includes("ACTIVITY")) {
                              router.push(`/tours/${item.id}`);
                            } else if (activeTab.includes("PACKAGE")) {
                              router.push(`/packages/${item.id}`);
                            } else if (activeTab.includes("TRANSFER")) {
                              router.push(`/transfers/${item.id}`);
                            } else if (activeTab.includes("VISA")) {
                              router.push(`/visas/${item.id}`);
                            } else if (activeTab.includes("RESTAURANT")) {
                              router.push(`/restaurants/${item.id}`);
                            } else {
                              router.push(`/hotels/${item.id}`);
                            }
                          }}
                          className="rounded-xl px-3.5 py-2 text-xs font-bold text-white transition-all shadow hover:shadow-md hover:scale-105"
                          style={{ backgroundColor: resolvedPrimary }}
                        >
                          View Details →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {activeBrandKey !== "wanderly" && (
        <section className="mx-auto mt-12 sm:mt-16 max-w-6xl px-4 sm:px-6">
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: resolvedPrimary }}
              >
                {activeBrandKey === "mytravel"
                  ? "Top Performing Hubs"
                  : activeBrandKey === "travelpro"
                    ? "Handpicked Asian Escapes"
                    : "Top Holiday Escapes"}
              </span>
              <h2 className="mt-1 text-xl sm:text-3xl font-extrabold text-slate-900">
                {activeBrandKey === "mytravel"
                  ? "Global Wholesale Portfolio"
                  : activeBrandKey === "travelpro"
                    ? "Featured Asian Journeys"
                    : "Popular Destinations & Packages"}
              </h2>
            </div>
            <Link
              href="/destinations"
              className="text-xs sm:text-sm font-bold hover:underline"
              style={{ color: resolvedPrimary }}
            >
              View all destinations →
            </Link>
          </div>

          {destLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <div className="mt-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : destError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
              <p>{destError}</p>
              <button
                type="button"
                onClick={() => {
                  setDestLoading(true);
                  getDestinations()
                    .then((data) => {
                      setFeaturedDestinations(data.slice(0, 6));
                      setDestLoading(false);
                    })
                    .catch((e) => {
                      setDestError(e instanceof Error ? e.message : "Failed to load destinations");
                      setDestLoading(false);
                    });
                }}
                className="mt-3 rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ========================================================
          4) BRAND TRUST PERKS
          ======================================================== */}
      {heroContent.perks.length > 0 && (
        <section className="mx-auto my-10 sm:my-16 max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {heroContent.perks.map((perk, i) => (
              <div
                key={`perk-${i}`}
                className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-4 sm:p-5 text-center shadow-sm"
              >
                <span className="mb-2 text-2xl sm:text-3xl">{perk.icon}</span>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">{perk.title}</h4>
                <p className="mt-1 text-[11px] sm:text-xs text-slate-500">{perk.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}