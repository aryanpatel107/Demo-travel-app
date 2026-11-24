"use client";

import React from "react";
import type { ModuleHomeSection } from "@/types/module-home.types";

import CardCarousel from "./CardCarousel";
import CardGrid from "./CardGrid";
import BannerCarousel from "./BannerCarousel";
import BannerTiles from "./BannerTiles";
import TileCarousel from "./TileCarousel";
import FeatureCards from "./FeatureCards";
import RouteGroupCards from "./RouteGroupCards";
import LinkChipGroup from "./LinkChipGroup";
import SeoText from "./SeoText";
import ComparisonTable from "./ComparisonTable";
import RecentSearches from "./RecentSearches";
import BuilderWidget from "./BuilderWidget";
import TransferPopularRoutes from "./TransferPopularRoutes";

export {
  CardCarousel,
  CardGrid,
  BannerCarousel,
  BannerTiles,
  TileCarousel,
  FeatureCards,
  RouteGroupCards,
  LinkChipGroup,
  SeoText,
  ComparisonTable,
  RecentSearches,
  BuilderWidget,
  TransferPopularRoutes,
};

export interface SectionComponentProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any;
  resolvedPrimary?: string;
}

const SECTION_REGISTRY: Record<string, React.ComponentType<SectionComponentProps>> = {
  // Carousel variants
  carousel: CardCarousel as React.ComponentType<SectionComponentProps>,
  row: CardCarousel as React.ComponentType<SectionComponentProps>,
  // Grid variants
  grid: CardGrid as React.ComponentType<SectionComponentProps>,
  // Banner variants
  "banner-carousel": BannerCarousel as React.ComponentType<SectionComponentProps>,
  "banner-tiles": BannerTiles as React.ComponentType<SectionComponentProps>,
  banners: BannerTiles as React.ComponentType<SectionComponentProps>,
  // Tile variants
  "tile-carousel": TileCarousel as React.ComponentType<SectionComponentProps>,
  tiles: TileCarousel as React.ComponentType<SectionComponentProps>,
  // Feature cards
  "feature-cards": FeatureCards as React.ComponentType<SectionComponentProps>,
  features: FeatureCards as React.ComponentType<SectionComponentProps>,
  // Route groups
  "route-groups": RouteGroupCards as React.ComponentType<SectionComponentProps>,
  routes: RouteGroupCards as React.ComponentType<SectionComponentProps>,
  // Link chips
  "link-chips": LinkChipGroup as React.ComponentType<SectionComponentProps>,
  links: LinkChipGroup as React.ComponentType<SectionComponentProps>,
  // SEO text
  "seo-text": SeoText as React.ComponentType<SectionComponentProps>,
  seo: SeoText as React.ComponentType<SectionComponentProps>,
  // Comparison
  comparison: ComparisonTable as React.ComponentType<SectionComponentProps>,
  // Recent searches
  "recent-searches": RecentSearches as React.ComponentType<SectionComponentProps>,
  // Transfer Popular Routes
  "transfer-popular-routes": TransferPopularRoutes as React.ComponentType<SectionComponentProps>,
  "popular-routes": TransferPopularRoutes as React.ComponentType<SectionComponentProps>,
  "route-tabs": TransferPopularRoutes as React.ComponentType<SectionComponentProps>,
  // Builder
  builder: BuilderWidget as React.ComponentType<SectionComponentProps>,
};

export function getSectionComponent(
  type: string
): React.ComponentType<SectionComponentProps> | null {
  const normalized = (type || "").toLowerCase().trim();
  const Component = SECTION_REGISTRY[normalized];

  if (!Component) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[SectionRegistry] Unknown section type: "${type}". This section will render nothing.`);
    }
    return null;
  }

  return Component;
}
