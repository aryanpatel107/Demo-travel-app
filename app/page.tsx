"use client";

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { getTrips } from "@/lib/apiClient";
import { getBrandDemoItems } from "@/lib/moduleDataService";
import { TRAVEL_HERO_VIDEOS, type DemoModuleItem, type TravelHeroVideo } from "@/data/moduleDemoData";
import {
  normalizeModuleKey,
  saveModuleScroll,
  restoreModuleScroll,
  VALID_MODULES,
} from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";
import Section from "@/components/home/Section";
import { FeatureCards, LinkChipGroup } from "@/components/home/sections";
import useModuleHome from "@/hooks/useModuleHome";
import TravelProModuleSections from "@/components/home/TravelProModuleSections";
import TechnoheavenHero from "@/components/home/TechnoheavenHero";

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
  FLIGHT: "✈️",
  TRANSFER: "🚗",
  VISA: "🛂",
  RESTAURANT: "🍽️",
  BUILDPACKAGE: "🧳",
  CRUISE: "🚢",
  CARRENTAL: "✨",
  FLIGHTHOTEL: "🎈",
  MICE: "💼",
};

const BRAND_DEFAULT_MODULES: Record<string, ServiceModuleItem[]> = {
  wanderly: [
    { serviceTypeId: 1, serviceCode: "HOTEL", serviceName: "Hotels", icon: "🏨" },
    { serviceTypeId: 2, serviceCode: "TOUR", serviceName: "Tour", icon: "/tour.svg", serviceIcon: "/tour.svg" },
    { serviceTypeId: 3, serviceCode: "PACKAGE", serviceName: "Packages", icon: "📦" },
    { serviceTypeId: 5, serviceCode: "FLIGHT", serviceName: "Flight", icon: "✈️" },
    { serviceTypeId: 6, serviceCode: "TRANSFER", serviceName: "Transfer", icon: "🚗" },
    { serviceTypeId: 7, serviceCode: "VISA", serviceName: "Visa", icon: "🛂" },
    { serviceTypeId: 8, serviceCode: "RESTAURANT", serviceName: "Restaurant", icon: "🍽️" },
    { serviceTypeId: 9, serviceCode: "BUILDPACKAGE", serviceName: "Build Package", icon: "🧳" },
    { serviceTypeId: 10, serviceCode: "CRUISE", serviceName: "Cruises", icon: "🚢" },
  ],
  travelpro: [
    { serviceTypeId: 1, serviceCode: "TOUR", serviceName: "Attractions", icon: "/icons/tripgo/activities-icon.webp", serviceIcon: "/icons/tripgo/activities-icon.webp" },
    { serviceTypeId: 4, serviceCode: "HOTEL", serviceName: "Hotels", icon: "/icons/tripgo/hotel-icon.webp", serviceIcon: "/icons/tripgo/hotel-icon.webp" },
    { serviceTypeId: 3, serviceCode: "TRANSFER", serviceName: "Airport Transfer", icon: "/icons/tripgo/transfer-icon.webp", serviceIcon: "/icons/tripgo/transfer-icon.webp" },
    { serviceTypeId: 2, serviceCode: "PACKAGE", serviceName: "Holidays", icon: "/icons/tripgo/holidays-icon.webp", serviceIcon: "/icons/tripgo/holidays-icon.webp" },
    { serviceTypeId: 5, serviceCode: "CARRENTAL", serviceName: "Car Rental", icon: "/icons/tripgo/car-rental-icon.webp", serviceIcon: "/icons/tripgo/car-rental-icon.webp" },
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

interface BookedTripItem {
  id: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  travelers: number;
  paymentStatus?: string;
}

interface ModuleHeroScene {
  videoUrl?: string;
  backupVideoUrl?: string;
  underlayImage: string;
  fallbackImage: string;
  title: string;
  accent: string;
  badge: string;
}

const GUJJU_MODULE_HERO_SCENES: Record<string, ModuleHeroScene> = {
  HOTEL: {
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupVideoUrl: "/videos/sea-island.mp4",
    underlayImage: "/banners/hotel-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "", // Clip already features "Explore more. Worry less." - kept empty to avoid duplicate display
    accent: "Travel With Confidence",
    badge: "Verified Hotel Deals",
  },
  TOUR: {
    underlayImage: "/banners/activities-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Sightseeing & Desert Safaris",
  },
  PACKAGE: {
    underlayImage: "/banners/packages-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Top Holiday Escapes",
  },
  ACTIVITY: {
    underlayImage: "/banners/activities-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Theme Parks & Tours",
  },
  FLIGHT: {
    underlayImage: "/banners/flight-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Instant Airfare Assistance",
  },
  TRANSFER: {
    underlayImage: "/banners/transfer-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Private Chauffeur Fleet",
  },
  VISA: {
    underlayImage: "/banners/visa-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Fast Document Assistance",
  },
  RESTAURANT: {
    underlayImage: "/banners/restaurant-search.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Curated Indian Restaurants",
  },
  BUILDPACKAGE: {
    underlayImage: "/banners/mice-packages.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Custom Holiday Builder",
  },
};

const TRAVELPRO_MODULE_HERO_SCENES: Record<string, ModuleHeroScene> = {
  TOUR: {
    underlayImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/8e0fab44-3b0e-4a21-a78a-43cab786b481_bannnner_langkawiiiii_R.webp",
    fallbackImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/8e0fab44-3b0e-4a21-a78a-43cab786b481_bannnner_langkawiiiii_R.webp",
    title: "Activities & Things to Do in Malaysia",
    accent: "Sightseeing Tours & Must-Visit Attractions",
    badge: "Top Rated Attractions",
  },
  HOTEL: {
    underlayImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/cef8bcc5-a07c-4a78-9c02-e65c0a8f8489_baliiiiiiiiii_R.webp",
    fallbackImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/cef8bcc5-a07c-4a78-9c02-e65c0a8f8489_baliiiiiiiiii_R.webp",
    title: "Find Your Perfect Stay in Malaysia",
    accent: "Luxury Beachfront Resorts & City Hotels",
    badge: "Best Rate Guarantee",
  },
  TRANSFER: {
    underlayImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/18d40f80-2164-4ce9-a51e-99576b6076bc_banngkokkkkk_R.webp",
    fallbackImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/18d40f80-2164-4ce9-a51e-99576b6076bc_banngkokkkkk_R.webp",
    title: "Reliable Airport & City Transfers",
    accent: "Punctual Chauffeurs & Private Fleet",
    badge: "24/7 Airport Fleet",
  },
  PACKAGE: {
    underlayImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/6dd7d8f5-f32d-4156-8a5e-a5b1ffc04769_singaporeeeeee_R.webp",
    fallbackImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/6dd7d8f5-f32d-4156-8a5e-a5b1ffc04769_singaporeeeeee_R.webp",
    title: "Unforgettable Malaysia Holiday Packages",
    accent: "Curated Island & Heritage Itineraries",
    badge: "All-Inclusive Packages",
  },
  CARRENTAL: {
    underlayImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/66ba7c37-0db3-4122-b9af-c054138ca21a_sydneyyyy_R.webp",
    fallbackImage: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/66ba7c37-0db3-4122-b9af-c054138ca21a_sydneyyyy_R.webp",
    title: "Rent A Car in Langkawi & Malaysia",
    accent: "Self-Drive Fleet & Best Prices Guaranteed",
    badge: "Self-Drive Fleet",
  },
};

const TRIPGO_MODULE_BANNERS: Record<
  string,
  Array<{
    id: string;
    destination: string;
    tagline: string;
    image: string;
    link: string;
    alt: string;
  }>
> = {
  TOUR: [
    {
      id: "langkawi-eagle",
      destination: "Langkawi",
      tagline: "Relax in Paradise",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/8e0fab44-3b0e-4a21-a78a-43cab786b481_bannnner_langkawiiiii_R.webp",
      link: "/tours?destination=Langkawi",
      alt: "Travel Agency in Langkawi, Malaysia | TripgoAsia",
    },
    {
      id: "bangkok-grand",
      destination: "Bangkok",
      tagline: "City of Angels",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/18d40f80-2164-4ce9-a51e-99576b6076bc_banngkokkkkk_R.webp",
      link: "/tours?destination=Bangkok",
      alt: "Explore Bangkok Tours | TripgoAsia",
    },
    {
      id: "bali-temple",
      destination: "Bali",
      tagline: "Island of the Gods",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/cef8bcc5-a07c-4a78-9c02-e65c0a8f8489_baliiiiiiiiii_R.webp",
      link: "/tours?destination=Bali",
      alt: "Bali Beaches & Temple Adventures | TripgoAsia",
    },
    {
      id: "sydney-harbor",
      destination: "Sydney",
      tagline: "Harbor & Beaches",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/66ba7c37-0db3-4122-b9af-c054138ca21a_sydneyyyy_R.webp",
      link: "/tours?destination=Sydney",
      alt: "Sydney Opera House & Harbor Tours | TripgoAsia",
    },
    {
      id: "seoul-culture",
      destination: "Seoul",
      tagline: "Tradition Meets Future",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/8fad6261-0dde-4096-94ba-c3a38cff919f_seoulll_R.webp",
      link: "/tours?destination=Seoul",
      alt: "Seoul Palaces & Urban Excursions | TripgoAsia",
    },
    {
      id: "singapore-gardens",
      destination: "Singapore",
      tagline: "City in Nature",
      image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/6dd7d8f5-f32d-4156-8a5e-a5b1ffc04769_singaporeeeeee_R.webp",
      link: "/tours?destination=Singapore",
      alt: "Singapore Attractions & Marina Bay | TripgoAsia",
    },
  ],
  CARRENTAL: [
    {
      id: "car-banner-langkawi",
      destination: "Langkawi & Malaysia",
      tagline: "Self-Drive Freedom Across Malaysia",
      image: "/placeholders/default.svg",
      link: "/car-rental",
      alt: "Car Rental in Langkawi, Malaysia | TripgoAsia",
    },
    {
      id: "car-banner-thailand",
      destination: "Phuket & Thailand",
      tagline: "Explore Scenic Coastal Roads",
      image: "/placeholders/default.svg",
      link: "/car-rental",
      alt: "Thailand Car Rental Deals | TripgoAsia",
    },
    {
      id: "car-banner-family-mpv",
      destination: "Kuala Lumpur & Beyond",
      tagline: "Spacious 7-Seater Family MPVs & SUVs",
      image: "/placeholders/default.svg",
      link: "/car-rental",
      alt: "Family MPV Car Hire | TripgoAsia",
    },
  ],
  TRANSFER: [
    {
      id: "transfer-banner-klia",
      destination: "KLIA & Kuala Lumpur",
      tagline: "Airport Transfer - Direct Pickups & Drops",
      image: "/placeholders/default.svg",
      link: "/transfers",
      alt: "Airport Transfer Kuala Lumpur | TripgoAsia",
    },
    {
      id: "transfer-banner-langkawi",
      destination: "Langkawi Airport (LGK)",
      tagline: "Hassle-Free Island Hotel Transfers",
      image: "/placeholders/default.svg",
      link: "/transfers",
      alt: "Langkawi Airport Transfer | TripgoAsia",
    },
    {
      id: "transfer-banner-bangkok",
      destination: "Bangkok & Phuket",
      tagline: "VIP Chauffeur & Private Minivans",
      image: "/placeholders/default.svg",
      link: "/transfers",
      alt: "Bangkok Airport Chauffeur | TripgoAsia",
    },
  ],
  HOTEL: [
    {
      id: "hotel-banner-bali-villas",
      destination: "Bali & Langkawi",
      tagline: "Luxury Beach Resorts & Pool Villas",
      image: "/placeholders/default.svg",
      link: "/hotels",
      alt: "Luxury Hotels in Bali & Langkawi | TripgoAsia",
    },
    {
      id: "hotel-banner-kl-skyline",
      destination: "Singapore & Kuala Lumpur",
      tagline: "Iconic City Stays with Infinity Pools",
      image: "/placeholders/default.svg",
      link: "/hotels",
      alt: "Kuala Lumpur & Singapore Luxury Hotels | TripgoAsia",
    },
    {
      id: "hotel-banner-phuket-resort",
      destination: "Phuket & Krabi",
      tagline: "Tropical Island Hideaways & Private Beaches",
      image: "/placeholders/default.svg",
      link: "/hotels",
      alt: "Phuket Beach Resorts | TripgoAsia",
    },
  ],
  PACKAGE: [
    {
      id: "package-banner-thailand",
      destination: "Thailand Twin Cities",
      tagline: "Handcrafted Multi-Day Holidays",
      image: "/placeholders/default.svg",
      link: "/packages",
      alt: "Holiday Packages in Thailand | TripgoAsia",
    },
    {
      id: "package-banner-bali",
      destination: "Bali Magical Odyssey",
      tagline: "All-Inclusive Tropical Escapes",
      image: "/placeholders/default.svg",
      link: "/packages",
      alt: "Bali Holiday Packages | TripgoAsia",
    },
    {
      id: "package-banner-malaysia",
      destination: "Malaysia Splendors",
      tagline: "KL, Genting & Langkawi Family Getaways",
      image: "/placeholders/default.svg",
      link: "/packages",
      alt: "Malaysia Tour Packages | TripgoAsia",
    },
  ],
};

const TRIPGO_PROMO_BANNERS = TRIPGO_MODULE_BANNERS.TOUR;

function ModuleTabIcon({
  iconUrl,
  code,
  alt,
  isActive,
  cdnBase,
}: {
  iconUrl?: string;
  code: string;
  alt: string;
  isActive: boolean;
  cdnBase: string;
}) {
  const [failed, setFailed] = useState(false);
  const defaultEmoji = DEFAULT_ICONS[code.toUpperCase()] || '✨';

  if (!iconUrl || failed) {
    if (code.toUpperCase() === 'TOUR') {
      return (
        <img
          src="/tour.svg"
          alt={alt}
          className={`h-4 w-4 sm:h-5 sm:w-5 object-contain transition-transform ${
            isActive ? 'brightness-0 invert scale-105' : ''
          }`}
        />
      );
    }
    return <span className="text-base sm:text-lg leading-none">{defaultEmoji}</span>;
  }

  const trimmed = iconUrl.trim();
  const isEmoji =
    /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(trimmed) ||
    (!trimmed.includes('/') && !trimmed.includes('.'));

  if (isEmoji) {
    return <span className="text-base sm:text-lg leading-none">{trimmed}</span>;
  }

  let resolved = trimmed;
  if (!resolved.startsWith('http://') && !resolved.startsWith('https://') && !resolved.startsWith('/')) {
    const cleanBase = cdnBase.endsWith('/') ? cdnBase : cdnBase + '/';
    resolved = cleanBase + resolved.replace(/^\/+/, '');
  }

  return (
    <img
      src={resolved}
      alt={alt}
      onError={() => setFailed(true)}
      className={`h-4 w-4 sm:h-5 sm:w-5 object-contain transition-transform ${
        isActive ? 'brightness-0 invert scale-105' : ''
      }`}
    />
  );
}

function HomeModuleSections({
  activeTab,
  resolvedPrimary,
}: {
  activeTab: string;
  resolvedPrimary: string;
}) {
  const { data: layout, loading } = useModuleHome(activeTab);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-4/3 bg-slate-100 rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!layout) return null;
  const activeSections = (layout.sections || [])
    .filter((s) => s.isActive)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-12">
      {activeSections.map((section) => (
        <Section
          key={section.id}
          section={section}
          resolvedPrimary={resolvedPrimary}
        />
      ))}
      {layout.featureCards?.length > 0 && (
        <FeatureCards items={layout.featureCards} resolvedPrimary={resolvedPrimary} />
      )}
      {layout.linkGroups?.length > 0 && (
        <LinkChipGroup items={layout.linkGroups} resolvedPrimary={resolvedPrimary} />
      )}
    </div>
  );
}

function HomePageContent() {
  const { branding, remoteConfig, config, contacts, primaryColor, brandKey } = useAppConfig();
  const { user } = useAuth();
  const router = useRouter();

  const brandNormalized = (branding.name || "").toLowerCase().replace(/[\s\-_]+/g, "");

  const activeBrandKey =
    brandKey === "travelpro" || brandNormalized.includes("tripgo")
      ? "travelpro"
      : brandKey === "mytravel" || brandNormalized.includes("techno")
        ? "mytravel"
        : "wanderly";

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
    const sanitizeModules = (list: ServiceModuleItem[]) => {
      return list
        .filter((m) => {
          const codeUpper = String(m.serviceCode ?? m.code ?? "").toUpperCase();
          return codeUpper !== "ACTIVITY";
        })
        .map((m) => {
          const codeUpper = String(m.serviceCode ?? m.code ?? "").toUpperCase();
          const nameLower = String(m.serviceName ?? m.name ?? "").toLowerCase();
          if (codeUpper === "TOUR" || nameLower.includes("activit") || nameLower === "tour") {
            return {
              ...m,
              serviceCode: "TOUR",
              code: "TOUR",
              serviceName: "Tour",
              name: "Tour",
              icon: m.serviceIcon || "/tour.svg",
              serviceIcon: m.serviceIcon || "/tour.svg",
            };
          }
          return m;
        });
    };

    // For wanderly (GujjuTours), ensure Tour is always present alongside the modules
    if (activeBrandKey === "wanderly") {
      const defaultList = BRAND_DEFAULT_MODULES.wanderly;
      if (Array.isArray(remoteConfig?.websiteModules) && remoteConfig.websiteModules.length > 0) {
        const remoteList = sanitizeModules(remoteConfig.websiteModules as ServiceModuleItem[]);
        const hasTour = remoteList.some(
          (m) =>
            String(m.serviceName ?? m.name ?? "").toLowerCase() === "tour" ||
            String(m.serviceCode ?? m.code ?? "").toUpperCase() === "TOUR"
        );
        if (hasTour) {
          return remoteList;
        }

        const merged: ServiceModuleItem[] = [];
        let tourInserted = false;
        for (const m of remoteList) {
          const codeUpper = String(m.serviceCode ?? m.code ?? "").toUpperCase();
          merged.push(m);
          if (codeUpper === "HOTEL" && !tourInserted) {
            merged.push({
              serviceTypeId: 2,
              serviceCode: "TOUR",
              code: "TOUR",
              serviceName: "Tour",
              name: "Tour",
              icon: "/tour.svg", serviceIcon: "/tour.svg",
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

    if (activeBrandKey === "travelpro") {
      return [
        { serviceTypeId: 1, serviceCode: "TOUR", serviceName: "Attractions", icon: "/icons/tripgo/activities-icon.webp", serviceIcon: "/icons/tripgo/activities-icon.webp" },
        { serviceTypeId: 4, serviceCode: "HOTEL", serviceName: "Hotels", icon: "/icons/tripgo/hotel-icon.webp", serviceIcon: "/icons/tripgo/hotel-icon.webp" },
        { serviceTypeId: 3, serviceCode: "TRANSFER", serviceName: "Airport Transfer", icon: "/icons/tripgo/transfer-icon.webp", serviceIcon: "/icons/tripgo/transfer-icon.webp" },
        { serviceTypeId: 2, serviceCode: "PACKAGE", serviceName: "Holidays", icon: "/icons/tripgo/holidays-icon.webp", serviceIcon: "/icons/tripgo/holidays-icon.webp" },
        { serviceTypeId: 5, serviceCode: "CARRENTAL", serviceName: "Car Rental", icon: "/icons/tripgo/car-rental-icon.webp", serviceIcon: "/icons/tripgo/car-rental-icon.webp" },
      ];
    }

    const baseList = (
      Array.isArray(remoteConfig?.websiteModules) && remoteConfig.websiteModules.length > 0
        ? remoteConfig.websiteModules
        : Array.isArray(branding.modules) && branding.modules.length > 0
          ? branding.modules
          : BRAND_DEFAULT_MODULES[activeBrandKey] || BRAND_DEFAULT_MODULES.wanderly
    ) as ServiceModuleItem[];

    return sanitizeModules(baseList);
  }, [remoteConfig?.websiteModules, branding.modules, activeBrandKey]);

  const modulesList = useMemo(
    () => rawModules.filter((m) => Boolean(m.serviceCode || m.code || m.serviceName || m.name)),
    [rawModules]
  );

  const searchParams = useSearchParams();
  const queryModule = useMemo(() => {
    return normalizeModuleKey(searchParams?.get("module") || searchParams?.get("tab"));
  }, [searchParams]);

  // URL is the single source of truth for the active module
  const [activeTab, setActiveTab] = useState<string>(() => queryModule || "HOTEL");

  // Keep activeTab strictly in sync with URL searchParams (browser back/forward, deep links)
  useEffect(() => {
    if (queryModule && queryModule !== activeTab) {
      setActiveTab(queryModule);
    }
  }, [queryModule, activeTab]);

  // Sync with Navbar or external module switch events
  useEffect(() => {
    const handleCustomModule = (e: Event) => {
      const ce = e as CustomEvent<{ module: string }>;
      const mapped = normalizeModuleKey(ce.detail?.module);
      if (mapped) {
        saveModuleScroll(activeTab);
        setActiveTab(mapped);
        const newUrl = mapped === "HOTEL" ? "/" : `/?module=${mapped}`;
        if (typeof window !== "undefined") {
          window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
        }
      }
    };
    window.addEventListener("tripgo_module_change", handleCustomModule);
    return () => window.removeEventListener("tripgo_module_change", handleCustomModule);
  }, [activeTab]);

  // Restore scroll position when returning from detail page or switching module
  useEffect(() => {
    restoreModuleScroll(activeTab);
  }, [activeTab]);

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

  // Dynamic date calculation: today/tomorrow onwards, formatted nicely ("01 Dec - 05 Dec")
  const getDynamicDateInfo = () => {
    const today = new Date();
    const checkIn = new Date(today);
    checkIn.setDate(today.getDate() + 1);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkIn.getDate() + 5);

    const fmtDisplay = (d: Date) => {
      const day = String(d.getDate()).padStart(2, "0");
      const month = d.toLocaleString("en-US", { month: "short" });
      return `${day} ${month}`;
    };
    const fmtIso = (d: Date) => d.toISOString().split("T")[0];

    return {
      todayIso: fmtIso(today),
      checkInIso: fmtIso(checkIn),
      checkOutIso: fmtIso(checkOut),
      displayRange: `${fmtDisplay(checkIn)} - ${fmtDisplay(checkOut)}`,
      displaySingle: fmtDisplay(checkIn),
    };
  };

  const [dateInfo] = useState(getDynamicDateInfo);
  const [checkInDate, setCheckInDate] = useState<string>(dateInfo.checkInIso);
  const [checkOutDate, setCheckOutDate] = useState<string>(dateInfo.checkOutIso);
  const [displayDateRange, setDisplayDateRange] = useState<string>(dateInfo.displayRange);
  const [displaySingleDate, setDisplaySingleDate] = useState<string>(dateInfo.displaySingle);
  const [guestRooms, setGuestRooms] = useState<string>("2 Guests, 1 Room");
  const [cruisePort, setCruisePort] = useState<string>("Dubai Marina / Port Rashid");
  const [cruiseMonth, setCruiseMonth] = useState<string>("Next 30 Days");
  const [cruiseNights, setCruiseNights] = useState<string>("3-5 Nights");
  const [cruiseGuests, setCruiseGuests] = useState<string>("2 Guests");
  const [buildBudget, setBuildBudget] = useState<string>("Premium Luxury");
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
  const [holidayDuration, setHolidayDuration] = useState<string>("All Durations");
  const [holidayTravelers, setHolidayTravelers] = useState<string>("2 Adults");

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

  // TripGoAsia Hero Banner Carousel state
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const currentModuleBanners = useMemo(() => {
    const code = activeTab.toUpperCase();
    return TRIPGO_MODULE_BANNERS[code] || TRIPGO_MODULE_BANNERS.TOUR;
  }, [activeTab]);

  useEffect(() => {
    setCurrentBannerIndex(0);
  }, [activeTab]);

  useEffect(() => {
    if (activeBrandKey !== "travelpro" || heroPaused) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % currentModuleBanners.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [activeBrandKey, heroPaused, currentModuleBanners.length]);

  // Current active module scene
  const currentModuleScene = useMemo(() => {
    if (activeBrandKey === "travelpro") {
      return (
        TRAVELPRO_MODULE_HERO_SCENES[activeTab.toUpperCase()] ||
        TRAVELPRO_MODULE_HERO_SCENES.TOUR
      );
    }
    return GUJJU_MODULE_HERO_SCENES[activeTab.toUpperCase()] || GUJJU_MODULE_HERO_SCENES.HOTEL;
  }, [activeTab, activeBrandKey]);

  // Immediate module background switch when user clicks ANY module tab (Hotels, Tour, Packages, Flight, etc.)
  useEffect(() => {
    if (activeBrandKey !== "wanderly") return;
    const scene = GUJJU_MODULE_HERO_SCENES[activeTab.toUpperCase()] || GUJJU_MODULE_HERO_SCENES.HOTEL;
    if (activeSlot === "A") {
      setSlotBSrc(scene.videoUrl || "/videos/gujju-hero-clip.mp4");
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
      setSlotASrc(scene.videoUrl || "/videos/gujju-hero-clip.mp4");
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

  const [liveDemoItems, setLiveDemoItems] = useState<DemoModuleItem[]>([]);

  useEffect(() => {
    let active = true;
    getBrandDemoItems(activeBrandKey).then((items) => {
      if (active) setLiveDemoItems(items);
    });
    return () => {
      active = false;
    };
  }, [activeBrandKey]);

  // Dynamic SQL Backend Inventory Filter (100% Live)
  const filteredDemoItems = useMemo(() => {
    return liveDemoItems.filter((item) => {
      const tabUpper = activeTab.toUpperCase();
      const codeUpper = item.moduleCode.toUpperCase();
      const matchesModule =
        tabUpper === codeUpper ||
        (tabUpper.includes("PACKAGE") && codeUpper.includes("PACKAGE")) ||
        (tabUpper.includes("HOTEL") && codeUpper.includes("HOTEL")) ||
        (tabUpper.includes("TOUR") && codeUpper.includes("TOUR")) ||
        (tabUpper.includes("FLIGHT") && codeUpper.includes("FLIGHT")) ||
        (tabUpper.includes("TRANSFER") && (codeUpper.includes("TRANSFER") || codeUpper.includes("CARRENTAL"))) ||
        (tabUpper.includes("VISA") && codeUpper.includes("VISA")) ||
        (tabUpper.includes("RESTAURANT") && codeUpper.includes("RESTAURANT")) ||
        (tabUpper.includes("BUILDPACKAGE") && codeUpper.includes("BUILDPACKAGE")) ||
        (tabUpper.includes("CRUISE") && codeUpper.includes("CRUISE"));

      if (!matchesModule) return false;

      // Strict Brand isolation: never leak other brand items
      if (activeBrandKey === "wanderly") {
        if (item.brandKey !== "wanderly") return false;
      } else if (activeBrandKey === "travelpro") {
        if (item.brandKey !== "travelpro") return false;
      } else {
        if (item.brandKey !== "mytravel") return false;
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
  }, [liveDemoItems, activeTab, activeBrandKey, destination, toCity, selectedStar, selectedCategory]);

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
      bgImage: "",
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
      bgImage: "",
      searchTitle: "Where in Asia?",
      searchPlaceholder: "Search Bali, Bangkok, Tokyo, Da Nang...",
      ctaLabel: "Explore Asia",
      perks: [
        { icon: "⛩️", title: "Local Insider Guides", desc: "Authentic cultural connections & trusted routes" },
        { icon: "🌴", title: "Curated Itineraries", desc: "Handpicked tropical resorts & boutique stays" },
        { icon: "/tour.svg", serviceIcon: "/tour.svg", title: "Flexible Planning", desc: "Customized schedules that suit your personal pace" },
        { icon: "📱", title: "24/7 Asia Concierge", desc: "English-speaking support throughout your trip" },
      ],
    },
    mytravel: {
      badge: "Global B2B Travel Platform & Technology",
      title: "Powering Global Travel Distribution.",
      accent: "B2B Wholesale Travel Engine",
      subtitle:
        "Advanced booking engines connecting wholesale hotel inventory, global flight feeds, and real-time XML/API solutions for travel professionals.",
      bgImage: "",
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
    bgImage: "",
    searchTitle: "Where are you going?",
    searchPlaceholder: "Search destination...",
    ctaLabel: "Search",
    perks: [],
  };

  // TECHNOHEAVEN: Render standalone exact Figma travel design with no old CSS or extra sections mixed in
  if (activeBrandKey === "mytravel") {
    return <TechnoheavenHero />;
  }

  return (
    <div className="relative min-h-screen w-full bg-slate-50 font-body text-slate-900 pb-20 sm:pb-28">
      {/* ========================================================
          1) BRAND-SPECIFIC HERO SECTION
          ======================================================== */}
      {activeBrandKey === "travelpro" ? (
        <section className="relative w-full bg-gradient-to-b from-orange-50/40 via-white to-slate-50 pt-4 sm:pt-6 pb-2">
          {/* Full Promotional Banner Slider */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div
              className="group relative w-full overflow-hidden rounded-2xl md:rounded-3xl shadow-xl bg-slate-900 border border-slate-200/80"
              onMouseEnter={() => setHeroPaused(true)}
              onMouseLeave={() => setHeroPaused(false)}
            >
              <Link
                href={currentModuleBanners[currentBannerIndex]?.link || "/tours"}
                className="block relative w-full h-[210px] sm:h-[310px] md:h-[390px] lg:h-[430px] overflow-hidden"
              >
                <img
                  key={currentModuleBanners[currentBannerIndex]?.id}
                  src={currentModuleBanners[currentBannerIndex]?.image}
                  alt={currentModuleBanners[currentBannerIndex]?.alt}
                  className="h-full w-full object-cover object-center transition-all duration-700"
                />
              </Link>

              {/* Navigation Arrows */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentBannerIndex((prev) =>
                    prev === 0 ? currentModuleBanners.length - 1 : prev - 1
                  );
                }}
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-md transition-all shadow-md opacity-80 group-hover:opacity-100 z-10 text-lg sm:text-xl font-bold"
                aria-label="Previous banner"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentBannerIndex((prev) =>
                    (prev + 1) % currentModuleBanners.length
                  );
                }}
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-black/45 hover:bg-black/75 text-white backdrop-blur-md transition-all shadow-md opacity-80 group-hover:opacity-100 z-10 text-lg sm:text-xl font-bold"
                aria-label="Next banner"
              >
                ›
              </button>

              {/* Slide Indicators */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-10 bg-black/35 backdrop-blur-md px-3.5 py-1.5 rounded-full">
                {currentModuleBanners.map((banner, idx) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setCurrentBannerIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentBannerIndex
                        ? "w-6 bg-[#FF932C]"
                        : "w-2 bg-white/60 hover:bg-white"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative w-full overflow-hidden bg-slate-900">
          {/* Background Layer: Real Running World Travel Clip for HOTEL module, or high-res Image for all other modules */}
          {activeBrandKey === "wanderly" ? (
            activeTab.toUpperCase() === "HOTEL" && currentModuleScene.videoUrl ? (
              <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900">
                {/* Underlay image guarantees NO BLACK SCREEN under any condition */}
                <img
                  src={currentModuleScene.underlayImage}
                  alt={currentModuleScene.accent}
                  onError={(e) => {
                    e.currentTarget.src = currentModuleScene.fallbackImage;
                  }}
                  className="hotel-hero-underlay brightness-[0.92]"
                />

                {/* Live Video Clip: Plays seamlessly over underlay for HOTEL module */}
                <video
                  key="hotel-gujju-video-clip"
                  autoPlay
                  muted
                  loop
                  playsInline
                  // @ts-ignore
                  webkit-playsinline="true"
                  preload="auto"
                  className="hotel-hero-video brightness-[0.95]"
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
                <div className="pointer-events-none absolute bottom-0 z-10 h-16 w-full bg-gradient-to-t from-black/50 to-transparent sm:hidden" />
                <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/35 via-transparent to-black/55 pointer-events-none" />
              </div>
            ) : (
              <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900">
                {/* Dynamic Module Background Image: changes immediately on click of any other module tab */}
                <img
                  key={`module-bg-${activeTab}-${currentModuleScene.underlayImage}`}
                  src={currentModuleScene.underlayImage}
                  alt={currentModuleScene.badge}
                  onError={(e) => {
                    e.currentTarget.src = currentModuleScene.fallbackImage;
                  }}
                  className="h-full w-full object-cover object-center brightness-[0.88] transition-all duration-500"
                />
                <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/50 via-black/25 to-black/60 pointer-events-none" />
              </div>
            )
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

          {/* Hero Text */}
          <div
            className={`relative z-10 mx-auto flex max-w-6xl flex-col px-6 sm:px-8 md:px-10 text-white ${
              activeBrandKey === "wanderly"
                ? activeTab.toUpperCase() === "HOTEL"
                  ? "aspect-video sm:aspect-auto sm:min-h-[390px] md:min-h-[490px] items-start justify-end pt-4 pb-8 sm:pb-16 md:pb-20 text-left"
                  : "min-h-[360px] sm:min-h-[430px] md:min-h-[490px] items-start justify-end pt-8 pb-14 sm:pb-16 md:pb-20 text-left"
                : "min-h-[340px] sm:min-h-[400px] md:min-h-[440px] items-center justify-center pt-10 pb-20 sm:pt-14 sm:pb-28 text-center"
            }`}
          >
            {activeBrandKey !== "wanderly" ? (
              <>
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
                <h1 className="font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-center">
                  {heroContent.title}
                </h1>
                <p
                  className="mt-1 sm:mt-1.5 font-black drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] text-xl sm:text-3xl md:text-4xl lg:text-5xl text-center"
                  style={{ color: "#38bdf8" }}
                >
                  {heroContent.accent}
                </p>
                {heroContent.subtitle && (
                  <p className="mt-3 sm:mt-4 max-w-2xl text-xs sm:text-base text-slate-200 drop-shadow">
                    {heroContent.subtitle}
                  </p>
                )}
              </>
            ) : (
              <>
                {activeTab.toUpperCase() !== "HOTEL" && (
                  <div className="mb-2">
                    <h1 className="font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-2xl sm:text-3xl md:text-4xl text-left">
                      Explore more. Worry less.
                    </h1>
                    <p className="mt-1 sm:mt-1.5 font-black text-[#f59e0b] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-xl sm:text-2xl md:text-3xl text-left">
                      Travel With Confidence
                    </p>
                  </div>
                )}

              </>
            )}
          </div>
        </section>
      )}

      {/* ========================================================
          2) SEARCH CARD (Overlapping Bottom of Hero - GujjuTours)
          ======================================================== */}
      {activeBrandKey === "wanderly" && (
        <section className="relative z-30 mx-auto -mt-6 sm:-mt-8 md:-mt-10 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl md:rounded-3xl border border-slate-100/90 bg-white p-4 sm:p-7 shadow-2xl backdrop-blur-md">
          {/* Service Tabs Row matching media_1793610862939_734d6c0a.png */}
          <div className="relative flex items-center border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => tabsScrollRef.current?.scrollBy({ left: -220, behavior: "smooth" })}
              className="hidden sm:flex shrink-0 items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors mr-2 shadow-sm text-xs"
              aria-label="Scroll left"
            >
              ◀
            </button>

            <div
              ref={tabsScrollRef}
              className="module-scrollbar flex items-center gap-2 sm:gap-2.5 overflow-x-auto -mx-1 px-1 flex-1 scroll-smooth pb-2 pt-1"
            >
              {modulesList.map((m, index) => {
                const code = String(m.serviceCode ?? m.code ?? "").toUpperCase();
                const serviceName = String(m.serviceName ?? m.name ?? "Service");
                const iconUrl = m.serviceIcon || (typeof m.icon === "string" ? m.icon : "");
                const isActive = activeTab === code;

                return (
                  <button
                    key={`module-${index}-${code}`}
                    type="button"
                    onClick={() => {
                      saveModuleScroll(activeTab);
                      setActiveTab(code);
                      const newUrl = code === "HOTEL" ? "/" : `/?module=${code}`;
                      if (typeof window !== "undefined") {
                        window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
                      }
                      setIsSearching(true);
                      setTimeout(() => setIsSearching(false), 200);
                    }}
                    className={`flex shrink-0 min-h-10 sm:min-h-11 items-center gap-2 sm:gap-2.5 rounded-full px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 select-none ${
                      isActive
                        ? "text-white shadow-md ring-2 ring-black/5"
                        : "bg-white border border-slate-200/90 text-slate-800 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                    style={isActive ? { backgroundColor: resolvedPrimary } : undefined}
                  >
                    <ModuleTabIcon
                      iconUrl={iconUrl}
                      code={code}
                      alt={serviceName}
                      isActive={isActive}
                      cdnBase={base}
                    />
                    <span>{serviceName}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => tabsScrollRef.current?.scrollBy({ left: 220, behavior: "smooth" })}
              className="hidden sm:flex shrink-0 items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors ml-2 shadow-sm text-xs"
              aria-label="Scroll right"
            >
              ▶
            </button>
          </div>

          {/* Module-Specific Search Form Fields */}
          {(activeBrandKey as string) === "travelpro" ? (
            /* ========================================================
               TRIPGOASIA MODULE SEARCH FIELDS
               ======================================================== */
            activeTab === "CARRENTAL" ? (
              /* --- TRIPGOASIA CAR RENTAL SEARCH --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pick-up & Return Location
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={pickupLocation || "Langkawi International Airport (LGK)"}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder="Langkawi Airport (LGK) or Kuah Jetty..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pick-up Date & Time
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value="Pick-up: Today, 10:00 AM"
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Return Date & Time
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value="Return: +3 Days, 10:00 AM"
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
                      <option value="All Cars">All Cars (Sedan, SUV, MPV)</option>
                      <option value="Economy Hatchback">Compact Hatchback (Perodua Myvi)</option>
                      <option value="Comfort Sedan">Comfort Sedan (Toyota Vios / Bezza)</option>
                      <option value="7-Seater Family MPV">7-Seater MPV (Avanza / Innova)</option>
                      <option value="Executive Van">Executive Van (Hyundai Starex)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/car-rental");
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Car Rental</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "TRANSFER" ? (
              /* --- TRIPGOASIA AIRPORT TRANSFERS SEARCH --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pickup Point
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={pickupLocation || "Langkawi Airport (LGK)"}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder="Langkawi Airport (LGK) or KLIA..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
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
                      value={dropoffLocation || "Pantai Cenang"}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      placeholder="Hotel, resort or beach area..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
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
                      value={`Transfer Date: 2026-10-01 at ${pickupTime}`}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Vehicle Type
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🚐</span>
                    <select
                      value={vehicleClass}
                      onChange={(e) => setVehicleClass(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Private Sedan (1-3 Pax)">Private Sedan (1-3 Pax)</option>
                      <option value="Luxury MPV (4-6 Pax)">Luxury MPV (Toyota Innova)</option>
                      <option value="Executive Minivan (7-10 Pax)">Executive Minivan (10 Pax)</option>
                      <option value="Tourist Coach (30 Pax)">Tourist Coach (30 Pax)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/transfers");
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Transfers</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "HOTEL" ? (
              /* --- TRIPGOASIA HOTELS SEARCH --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Destination / Hotel
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Where are you staying? e.g. Langkawi, Pantai Cenang..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Check-In / Out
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
                    Guests & Rooms
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={guestRooms}
                      onChange={(e) => setGuestRooms(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Guests, 1 Room">2 Guests, 1 Room</option>
                      <option value="1 Guest, 1 Room">1 Guest, 1 Room</option>
                      <option value="4 Guests, 2 Rooms">4 Guests, 2 Rooms</option>
                      <option value="Family Suite">Family Suite</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Rating / Star
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">⭐</span>
                    <select
                      value={selectedStar}
                      onChange={(e) => setSelectedStar(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="ALL">All Star Ratings</option>
                      <option value="5">5-Star Luxury Resorts</option>
                      <option value="4">4-Star Beachfront Hotels</option>
                      <option value="3">3-Star Boutique Stays</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/hotels${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Hotels</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "PACKAGE" ? (
              /* --- TRIPGOASIA HOLIDAYS SEARCH --- */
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
                      placeholder="Where to spend your holiday? (e.g. Langkawi, Malaysia)..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Duration
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">⏳</span>
                    <select
                      value={holidayDuration}
                      onChange={(e) => setHolidayDuration(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="All Durations">All Durations</option>
                      <option value="3-4 Days">3-4 Days (Weekend Getaway)</option>
                      <option value="5-7 Days">5-7 Days (Island Explorer)</option>
                      <option value="8+ Days">8+ Days (Full Grand Tour)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Departure Month
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value="Next 30 Days"
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Travelers
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={holidayTravelers}
                      onChange={(e) => setHolidayTravelers(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Adults">2 Adults (Couple)</option>
                      <option value="1 Adult">1 Adult Solo</option>
                      <option value="Family">Family (2 Adults, 2 Kids)</option>
                      <option value="Group">Group 6+ Travelers</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/packages${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Holidays</span>
                  </button>
                </div>
              </div>
            ) : (
              /* --- TRIPGOASIA ATTRACTIONS SEARCH (DEFAULT) --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    DESTINATION / ATTRACTION
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-red-500 text-base">📍</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Maldives"
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 placeholder:text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    CATEGORY
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400 text-base">🎡</span>
                    <select
                      value={tourType}
                      onChange={(e) => setTourType(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="All Attractions">All Attractions</option>
                      <option value="Boat Tours">Island Hopping & Boat Tours</option>
                      <option value="Water Sports">Water Sports & Jet Ski</option>
                      <option value="Theme Park">Theme Parks & Tickets</option>
                      <option value="Dinner Cruise">Sunset Cruises with Dinner</option>
                      <option value="Eco Adventure">Kilim Karst Mangrove Safari</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    TOUR DATE
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400 text-base">📅</span>
                    <input
                      type="text"
                      value="2026-10-02"
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    TRAVELERS
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400 text-base">👥</span>
                    <select
                      value={guestRooms}
                      onChange={(e) => setGuestRooms(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Adults, 0 Children">2 Adults, 0 Children</option>
                      <option value="1 Adult, 0 Children">1 Adult Solo</option>
                      <option value="2 Adults, 2 Children">Family (2 Adults, 2 Kids)</option>
                      <option value="4 Adults, 0 Children">4 Adults Group</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/tours${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Attractions</span>
                  </button>
                </div>
              </div>
            )
          ) : (
            /* ========================================================
               DEFAULT OTHER BRANDS (Wanderly / Technoheaven)
               Module-Specific Search Forms for every module
               ======================================================== */
            activeTab.includes("FLIGHT") ? (
              /* --- FLIGHT SEARCH: From, To, Departure/Return, Travelers & Class --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">From (Origin)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🛫</span>
                    <input
                      type="text"
                      value={originCity}
                      onChange={(e) => setOriginCity(e.target.value)}
                      placeholder="Origin e.g. Mumbai, Ahmedabad..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">To (Destination)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🛬</span>
                    <input
                      type="text"
                      value={toCity}
                      onChange={(e) => setToCity(e.target.value)}
                      placeholder="Destination e.g. Dubai, London..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Departure / Return</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displayDateRange}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travelers & Class</label>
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
                      router.push(`/flights?origin=${encodeURIComponent(originCity)}&destination=${encodeURIComponent(toCity)}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Flights</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "TOUR" ? (
              /* --- TOUR SEARCH: Destination, Travel Date, Travelers --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col lg:col-span-2">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Dubai, Singapore, Bali, Goa..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travel Date</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displayDateRange}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travelers</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={guestRooms}
                      onChange={(e) => setGuestRooms(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Guests, 1 Room">2 Adults</option>
                      <option value="1 Guest, 1 Room">1 Adult (Solo)</option>
                      <option value="Family">Family (2 Adults, 2 Kids)</option>
                      <option value="Group">Group (6+ Guests)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end lg:col-span-4 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/tours${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Attractions & Sightseeing</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "PACKAGE" ? (
              /* --- PACKAGE SEARCH: Destination, Travel Date, Travelers --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col lg:col-span-2">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🏖️</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Dubai, Bali, Thailand, Kashmir, Varanasi..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travel Dates</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displayDateRange}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travelers</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={holidayTravelers}
                      onChange={(e) => setHolidayTravelers(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Adults">2 Adults (Couple)</option>
                      <option value="1 Adult">1 Adult (Solo)</option>
                      <option value="Family">Family (2 Adults, 2 Kids)</option>
                      <option value="Group">Group (6+ Guests)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end lg:col-span-4 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/packages${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Holiday Packages</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "TRANSFER" ? (
              /* --- TRANSFER SEARCH: Pickup, Drop, Date & Time, Passengers, Vehicle Type --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Pickup Location</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder="Airport, Hotel or Station..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Drop Location</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🏁</span>
                    <input
                      type="text"
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      placeholder="Hotel, Resort or City..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Date & Time</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">⏰</span>
                    <input
                      type="text"
                      value={`${displaySingleDate}, ${pickupTime}`}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Vehicle Type</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🚐</span>
                    <select
                      value={vehicleClass}
                      onChange={(e) => setVehicleClass(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Private Sedan (1-3 Pax)">Sedan (1-3 Pax)</option>
                      <option value="Luxury MPV (4-6 Pax)">Luxury MPV (4-6 Pax)</option>
                      <option value="Executive Minivan (7-10 Pax)">VIP Minivan (7-10 Pax)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/transfers?pickup=${encodeURIComponent(pickupLocation)}&dropoff=${encodeURIComponent(dropoffLocation)}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Transfers</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "VISA" ? (
              /* --- VISA SEARCH: Country, Nationality, Travel Date (NO ROOMS!) --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Destination Country</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🛂</span>
                    <input
                      type="text"
                      value={visaCountry}
                      onChange={(e) => setVisaCountry(e.target.value)}
                      placeholder="Dubai, Singapore, Sri Lanka..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Passport Nationality</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🌐</span>
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="IN">IN</option>
                      <option value="AE">AE</option>
                      <option value="US">US</option>
                      <option value="GB">GB</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Intended Travel Date</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displaySingleDate}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/visas${visaCountry ? `?country=${encodeURIComponent(visaCountry)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Check Requirements</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "RESTAURANT" ? (
              /* --- RESTAURANT SEARCH: City, Date, Time, Guests (NO ROOMS!) --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">City / Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🍴</span>
                    <input
                      type="text"
                      value={destination || "Dubai"}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Dubai, Bangkok, Bali..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Dining Date</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displaySingleDate}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Dining Time</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">⏰</span>
                    <select
                      value={diningTime}
                      onChange={(e) => setDiningTime(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Lunch: 1:00 PM">Lunch: 1:00 PM</option>
                      <option value="Dinner: 7:30 PM">Dinner: 7:30 PM</option>
                      <option value="Dinner: 8:30 PM">Dinner: 8:30 PM</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Guests</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={partySize}
                      onChange={(e) => setPartySize(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Guests">2 Guests</option>
                      <option value="4 Guests">4 Guests</option>
                      <option value="6 Guests">6 Guests</option>
                      <option value="8+ Family Group">8+ Family Group</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/restaurants${destination ? `?city=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Find Restaurants</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "CRUISE" ? (
              /* --- CRUISE SEARCH: Departure Port / Destination, Month, Nights, Guests --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Port / Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🚢</span>
                    <input
                      type="text"
                      value={cruisePort}
                      onChange={(e) => setCruisePort(e.target.value)}
                      placeholder="Dubai Marina, Singapore, Halong..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Sailing Month</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <select
                      value={cruiseMonth}
                      onChange={(e) => setCruiseMonth(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Next 30 Days">Next 30 Days</option>
                      <option value="December 2026">December 2026</option>
                      <option value="January 2027">January 2027</option>
                      <option value="Summer 2027">Summer 2027</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Duration</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">⚓</span>
                    <select
                      value={cruiseNights}
                      onChange={(e) => setCruiseNights(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Day Cruise">Day Cruise / Evening</option>
                      <option value="2-4 Nights">2-4 Nights Short Cruise</option>
                      <option value="5-7 Nights">5-7 Nights Ocean Voyage</option>
                      <option value="8+ Nights">8+ Nights Grand Voyage</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Guests</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={cruiseGuests}
                      onChange={(e) => setCruiseGuests(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Guests">2 Guests (1 Cabin)</option>
                      <option value="1 Guest">1 Guest Solo</option>
                      <option value="Family (4 Guests)">Family (4 Guests)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/cruises${cruisePort ? `?destination=${encodeURIComponent(cruisePort)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Find Cruises</span>
                  </button>
                </div>
              </div>
            ) : activeTab === "BUILDPACKAGE" ? (
              /* --- BUILDPACKAGE SEARCH: Destination, Dates, Travelers, Budget --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={destination || "Dubai"}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Dubai, Bali, Langkawi..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travel Dates</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displayDateRange}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Travelers</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={holidayTravelers}
                      onChange={(e) => setHolidayTravelers(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Adults">2 Adults</option>
                      <option value="1 Adult">1 Adult Solo</option>
                      <option value="Family">Family (4 Pax)</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Budget Tier</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">💎</span>
                    <select
                      value={buildBudget}
                      onChange={(e) => setBuildBudget(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="Economy Plus">Economy Plus (3★ - 4★)</option>
                      <option value="Premium Luxury">Premium Luxury (4★ - 5★)</option>
                      <option value="Ultra Luxury">Ultra VIP & 5★ Palaces</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/build-package${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Build Package</span>
                  </button>
                </div>
              </div>
            ) : (
              /* --- HOTEL SEARCH (DEFAULT): Destination, Nationality, Dates, Guests & Rooms --- */
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Destination</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📍</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Dubai, Goa, Bali..."
                      className="w-full min-h-11 rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-sm font-semibold text-slate-800 placeholder-slate-400 transition-colors focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Nationality</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">🌐</span>
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                    >
                      <option value="IN">IN</option>
                      <option value="AE">AE</option>
                      <option value="US">US</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Dates</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">📅</span>
                    <input
                      type="text"
                      value={displayDateRange}
                      readOnly
                      className="w-full min-h-11 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 transition-colors focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col">
                  <label className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">Guests & Rooms</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-slate-400">👥</span>
                    <select
                      value={guestRooms}
                      onChange={(e) => setGuestRooms(e.target.value)}
                      className="w-full min-h-11 appearance-none rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-8 text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none"
                    >
                      <option value="2 Guests, 1 Room">2 Guests, 1 Room</option>
                      <option value="1 Guest, 1 Room">1 Guest, 1 Room</option>
                      <option value="Family, 2 Rooms">Family, 2 Rooms</option>
                    </select>
                    <span className="pointer-events-none absolute right-3 text-xs text-slate-400">▼</span>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      router.push(`/hotels${destination ? `?destination=${encodeURIComponent(destination)}` : ""}`);
                    }}
                    className="flex min-h-11 h-11 sm:h-[46px] w-full items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
                    style={{ backgroundColor: resolvedPrimary }}
                  >
                    <span>Search Hotels</span>
                  </button>
                </div>
              </div>
            )
          )}

          {/* Quick Booking Confirmation Toast */}
          {bookingToast && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg animate-fade-in">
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
      )}

      {/* Global Floating Toast for Booking feedback across all brands */}
      {bookingToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center justify-between gap-4 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-2xl animate-fade-in">
          <span>{bookingToast}</span>
          <button
            type="button"
            onClick={() => setBookingToast(null)}
            className="text-white hover:opacity-80 font-black ml-2"
          >
            ✕
          </button>
        </div>
      )}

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

          <HomeModuleSections
            activeTab={activeTab}
            resolvedPrimary={resolvedPrimary}
          />
        </section>
      )}

      {/* ========================================================
          3b) TRIPGOASIA ASIAN MODULE CONTENT (Dynamic Inventory)
          ======================================================== */}
      {activeBrandKey === "travelpro" && (
        <TravelProModuleSections
          activeTab={activeTab}
          resolvedPrimary={resolvedPrimary}
          demoItems={liveDemoItems}
          onSelectCityFilter={(city) => {
            setDestination(city);
          }}
          onBookNow={(item) => {
            setBookingToast(`✓ Selected ${item.title} (${item.price} ${item.unit})! Added to your booking session.`);
            setTimeout(() => setBookingToast(null), 4000);
          }}
        />
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <HomePageContent />
    </Suspense>
  );
}