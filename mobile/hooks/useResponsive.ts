import { useWindowDimensions } from "react-native";
import { useMemo } from "react";

export interface ResponsiveConfig {
  width: number;
  height: number;
  isSmallPhone: boolean; // < 360px
  isPhone: boolean;      // 360px - 599px
  isFoldable: boolean;   // 600px - 839px (Galaxy Z Fold, Pixel Fold, compact foldables)
  isTablet: boolean;     // 840px - 1023px (iPad Mini, iPad 10th gen, Android tablets)
  isDesktop: boolean;    // >= 1024px
  isWide: boolean;       // >= 600px
  isLandscape: boolean;
  gridColumns: number;
  cardWidth: number | "100%";
  gridGap: number;
  gridPadding: number;
  cardImageHeight: number;
  containerMaxWidth: number;
  heroVideoHeight: number;
  heroVideoObjectPosition: string;
  tripGoBannerHeight: number;
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    containerPadding: number;
  };
  fontScale: (baseSize: number) => number;
}

/**
 * Calculates optimal hero video height to prevent letterboxing / extreme stretching
 */
export function getHeroVideoHeight(width: number): number {
  if (width < 400) return Math.max(200, Math.round(width * 0.56));
  if (width < 600) return Math.round(width * 0.50);
  if (width < 900) return Math.min(360, Math.max(270, Math.round(width * 0.44)));
  return 440;
}

/**
 * Mathematically proven object-position percentage ensuring the baked-in
 * text in gujju-hero-clip.mp4 (located at X: 310 - 1041px in 1920x620 frame)
 * is NEVER cropped on the left, while maintaining proper margin across all devices.
 */
export function getHeroVideoObjectPosition(width: number): string {
  if (width < 400) return "18% center";
  if (width < 600) return "20% center";
  if (width < 900) return "22% center";
  return "26% center";
}

/**
 * Responsive banner height for TripGoAsia promotional carousel
 */
export function getTripGoBannerHeight(width: number): number {
  if (width < 400) return 190;
  if (width < 600) return 220;
  if (width < 900) return 290;
  return 360;
}

export function useResponsive(): ResponsiveConfig {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isSmallPhone = width < 360;
    const isPhone = width >= 360 && width < 600;
    const isFoldable = width >= 600 && width < 840;
    const isTablet = width >= 840 && width < 1024;
    const isDesktop = width >= 1024;
    const isWide = width >= 600;
    const isLandscape = width > height;

    const gridColumns = isDesktop ? 3 : isWide ? 2 : 1;
    const containerMaxWidth = 1200;
    const gridGap = isSmallPhone ? 12 : 16;
    const gridPadding = isSmallPhone ? 12 : isWide ? 20 : 16;
    const effectiveWidth = Math.min(width, containerMaxWidth);
    const cardWidth: number | "100%" =
      gridColumns > 1
        ? Math.floor(
            (effectiveWidth - gridPadding * 2 - (gridColumns - 1) * gridGap) /
              gridColumns
          )
        : "100%";
    const cardImageHeight = isSmallPhone ? 156 : isWide ? 188 : 180;

    const spacing = {
      xs: isSmallPhone ? 4 : 6,
      sm: isSmallPhone ? 6 : 8,
      md: isSmallPhone ? 10 : 14,
      lg: isSmallPhone ? 14 : 18,
      xl: isSmallPhone ? 18 : 24,
      containerPadding: isSmallPhone ? 10 : isPhone ? 14 : isFoldable ? 18 : 24,
    };

    const fontScale = (baseSize: number) => {
      if (isSmallPhone) return Math.max(10, Math.round(baseSize * 0.9));
      if (isFoldable || isTablet) return Math.round(baseSize * 1.05);
      if (isDesktop) return Math.round(baseSize * 1.1);
      return baseSize;
    };

    return {
      width,
      height,
      isSmallPhone,
      isPhone,
      isFoldable,
      isTablet,
      isDesktop,
      isWide,
      isLandscape,
      gridColumns,
      cardWidth,
      gridGap,
      gridPadding,
      cardImageHeight,
      containerMaxWidth,
      heroVideoHeight: getHeroVideoHeight(width),
      heroVideoObjectPosition: getHeroVideoObjectPosition(width),
      tripGoBannerHeight: getTripGoBannerHeight(width),
      spacing,
      fontScale,
    };
  }, [width, height]);
}

export default useResponsive;

