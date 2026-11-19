"use client";

import React from "react";
import { normalizeModuleKey } from "@/lib/navigation";

export interface ModuleHeroScene {
  videoUrl?: string;
  backupVideoUrl?: string;
  underlayImage: string;
  fallbackImage: string;
  title: string;
  accent: string;
  badge: string;
}

export const GUJJU_MODULE_HERO_SCENES: Record<string, ModuleHeroScene> = {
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
  CRUISE: {
    underlayImage: "/banners/mice-packages.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Ocean & Island Cruises",
  },
  BUILDPACKAGE: {
    underlayImage: "/banners/mice-packages.webp",
    fallbackImage: "/placeholders/default.svg",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Custom Holiday Builder",
  },
};

export interface ModuleHeroProps {
  module: string;
}

export function ModuleHero({ module }: ModuleHeroProps) {
  const norm = normalizeModuleKey(module) || "HOTEL";
  const scene = GUJJU_MODULE_HERO_SCENES[norm] || GUJJU_MODULE_HERO_SCENES.HOTEL;
  const isHotel = norm === "HOTEL" && Boolean(scene.videoUrl);

  return (
    <section className="relative w-full overflow-hidden bg-slate-900">
      {/* Background Layer: Real Running World Travel Clip for HOTEL module, or high-res Image for all other modules */}
      {isHotel ? (
        <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900">
          {/* Underlay image guarantees NO BLACK SCREEN under any condition */}
          <img
            src={scene.underlayImage}
            alt={scene.accent}
            onError={(e) => {
              e.currentTarget.src = scene.fallbackImage;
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
            <source src={scene.videoUrl} type="video/mp4" />
            {scene.backupVideoUrl && (
              <source src={scene.backupVideoUrl} type="video/mp4" />
            )}
          </video>

          {/* Ambient vignette and readable gradient overlay matching GujjuTours */}
          <div className="pointer-events-none absolute bottom-0 z-10 h-16 w-full bg-gradient-to-t from-black/50 to-transparent sm:hidden" />
          <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/35 via-transparent to-black/55 pointer-events-none" />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900">
          {/* Dynamic Module Background Image */}
          <img
            key={`module-bg-${norm}-${scene.underlayImage}`}
            src={scene.underlayImage}
            alt={scene.badge}
            onError={(e) => {
              e.currentTarget.src = scene.fallbackImage;
            }}
            className="h-full w-full object-cover object-center brightness-[0.88] transition-all duration-500"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/50 via-black/25 to-black/60 pointer-events-none" />
        </div>
      )}

      {/* Hero Text */}
      <div
        className={`relative z-10 mx-auto flex max-w-6xl flex-col px-6 sm:px-8 md:px-10 text-white ${
          isHotel
            ? "aspect-video sm:aspect-auto sm:min-h-[390px] md:min-h-[490px] items-start justify-end pt-4 pb-8 sm:pb-16 md:pb-20 text-left"
            : "min-h-[360px] sm:min-h-[430px] md:min-h-[490px] items-start justify-end pt-8 pb-14 sm:pb-16 md:pb-20 text-left"
        }`}
      >
        {!isHotel && (
          <div className="mb-2">
            <h1 className="font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-2xl sm:text-3xl md:text-4xl text-left">
              {scene.title || "Explore more. Worry less."}
            </h1>
            <p className="mt-1 sm:mt-1.5 font-black text-[#f59e0b] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-xl sm:text-2xl md:text-3xl text-left">
              {scene.accent || "Travel With Confidence"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ModuleHero;
