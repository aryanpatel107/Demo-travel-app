"use client";

import React, { useState, useEffect, useRef } from "react";
import { normalizeModuleKey } from "@/lib/navigation";
import { useLocalization } from "@/components/localization/LocalizationContext";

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
    fallbackImage: "/banners/hotel-search.webp",
    title: "", // Clip already features "Explore more. Worry less." - kept empty to avoid duplicate display
    accent: "Travel With Confidence",
    badge: "Verified Hotel Deals",
  },
  TOUR: {
    underlayImage: "/banners/activities-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Sightseeing & Desert Safaris",
  },
  PACKAGE: {
    underlayImage: "/banners/packages-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Top Holiday Escapes",
  },
  FLIGHT: {
    underlayImage: "/banners/flight-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Instant Airfare Assistance",
  },
  TRANSFER: {
    underlayImage: "/banners/transfer-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Private Chauffeur Fleet",
  },
  VISA: {
    underlayImage: "/banners/visa-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Fast Document Assistance",
  },
  RESTAURANT: {
    underlayImage: "/banners/restaurant-search.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Curated Indian Restaurants",
  },
  CRUISE: {
    underlayImage: "/banners/mice-packages.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Ocean & Island Cruises",
  },
  BUILDPACKAGE: {
    underlayImage: "/banners/mice-packages.webp",
    fallbackImage: "/banners/hotel-search.webp",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    badge: "Custom Holiday Builder",
  },
};

export interface ModuleHeroProps {
  module: string;
  compact?: boolean;
}

interface HeroLayer {
  module: string;
  scene: ModuleHeroScene;
}

export function ModuleHero({ module, compact = false }: ModuleHeroProps) {
  const { t } = useLocalization();
  const norm = normalizeModuleKey(module) || "HOTEL";
  const [activeLayer, setActiveLayer] = useState<HeroLayer>(() => ({
    module: norm,
    scene: GUJJU_MODULE_HERO_SCENES[norm] || GUJJU_MODULE_HERO_SCENES.HOTEL,
  }));
  const [outgoingLayer, setOutgoingLayer] = useState<HeroLayer | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const nextScene =
      GUJJU_MODULE_HERO_SCENES[norm] || GUJJU_MODULE_HERO_SCENES.HOTEL;

    if (norm !== activeLayer.module) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setOutgoingLayer(activeLayer);
      setActiveLayer({ module: norm, scene: nextScene });

      // Fallback: unmount outgoing layer after 600ms if transitionend didn't fire
      timerRef.current = setTimeout(() => {
        setOutgoingLayer(null);
        timerRef.current = null;
      }, 600);
    }
  }, [norm, activeLayer]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const renderMedia = (layer: HeroLayer, isOutgoing: boolean) => {
    const isHotel = layer.module === "HOTEL" && Boolean(layer.scene.videoUrl);

    return (
      <div
        key={`hero-layer-${layer.module}`}
        onTransitionEnd={() => {
          if (isOutgoing) {
            if (timerRef.current) {
              clearTimeout(timerRef.current);
              timerRef.current = null;
            }
            setOutgoingLayer(null);
          }
        }}
        className={`absolute inset-0 z-0 overflow-hidden bg-slate-900 transition-opacity duration-500 ${
          isOutgoing ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {isHotel ? (
          <>
            <img
              src={layer.scene.underlayImage}
              alt={layer.scene.accent}
              onError={(e) => {
                e.currentTarget.src = layer.scene.fallbackImage;
              }}
              className="hotel-hero-underlay brightness-[0.92]"
            />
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
              <source src={layer.scene.videoUrl} type="video/mp4" />
              {layer.scene.backupVideoUrl && (
                <source src={layer.scene.backupVideoUrl} type="video/mp4" />
              )}
            </video>
            <div className="pointer-events-none absolute bottom-0 z-10 h-16 w-full bg-gradient-to-t from-black/50 to-transparent sm:hidden" />
            <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/35 via-transparent to-black/55 pointer-events-none" />
          </>
        ) : (
          <>
            <img
              key={`module-bg-${layer.module}-${layer.scene.underlayImage}`}
              src={layer.scene.underlayImage}
              alt={layer.scene.badge}
              onError={(e) => {
                e.currentTarget.src = layer.scene.fallbackImage;
              }}
              className="h-full w-full object-cover object-center brightness-[0.88] transition-all duration-500"
            />
            <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/50 via-black/25 to-black/60 pointer-events-none" />
          </>
        )}
      </div>
    );
  };

  const isHotel = activeLayer.module === "HOTEL" && Boolean(activeLayer.scene.videoUrl);

  return (
    <section
      className={`relative w-full overflow-hidden bg-slate-900 ${
        compact ? "h-28 sm:h-32" : ""
      }`}
      data-hero-module={activeLayer.module}
    >
      {outgoingLayer && renderMedia(outgoingLayer, true)}
      {renderMedia(activeLayer, false)}

      {/* Hero Text */}
      <div
        className={`relative z-10 mx-auto flex max-w-6xl flex-col px-6 sm:px-8 md:px-10 text-white ${
          compact
            ? "h-28 sm:h-32 items-center justify-center pt-0 pb-0"
            : isHotel
            ? "aspect-video sm:aspect-auto sm:min-h-[390px] md:min-h-[490px] items-start justify-end pt-4 pb-16 sm:pb-20 md:pb-24 text-left"
            : "min-h-[360px] sm:min-h-[430px] md:min-h-[490px] items-start justify-end pt-8 pb-16 sm:pb-20 md:pb-24 text-left"
        }`}
      >
        {!compact && !isHotel && (
          <div className="mb-2">
            <h1 className="font-black tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-2xl sm:text-3xl md:text-4xl text-left">
              {t("hero.tagline", activeLayer.scene.title || "Explore more. Worry less.")}
            </h1>
            <p className="mt-1 sm:mt-1.5 font-black text-[#f59e0b] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] text-xl sm:text-2xl md:text-3xl text-left">
              {t("hero.accent", activeLayer.scene.accent || "Travel With Confidence")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ModuleHero;
