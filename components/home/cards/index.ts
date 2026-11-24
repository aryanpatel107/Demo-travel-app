"use client";

import React from "react";
import HotelCard from "./HotelCard";
import TourCard from "./TourCard";
import VehicleCard from "./VehicleCard";
import RestaurantCard from "./RestaurantCard";
import PackageCard from "./PackageCard";
import VisaCard from "./VisaCard";
import RouteCard from "./RouteCard";
import FlightCard from "./FlightCard";
import CruiseCard from "./CruiseCard";
import VehicleClassCard from "./VehicleClassCard";

export {
  HotelCard,
  TourCard,
  VehicleCard,
  VehicleClassCard,
  RestaurantCard,
  PackageCard,
  VisaCard,
  RouteCard,
  FlightCard,
  CruiseCard,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CARD_MAP: Record<string, React.ComponentType<{ item: any; resolvedPrimary?: string }>> = {
  hotel: HotelCard,
  tour: TourCard,
  vehicle: VehicleCard,
  "vehicle-class": VehicleClassCard,
  restaurant: RestaurantCard,
  package: PackageCard,
  visa: VisaCard,
  route: RouteCard,
  flight: FlightCard,
  cruise: CruiseCard,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getCardComponent(
  cardType?: string,
  module?: string
): React.ComponentType<{ item: any; resolvedPrimary?: string }> {
  const mod = (module || "").toLowerCase().trim();
  const normalized = (cardType || "").toLowerCase().trim();

  // If module is FLIGHT or cardType specifies flight/airline, always use FlightCard
  if (
    mod === "flight" ||
    mod === "flights" ||
    normalized.includes("flight") ||
    normalized.includes("airline")
  ) {
    return FlightCard;
  }

  // If module is TRANSFER and card is vehicle/vehicle-class, always use VehicleClassCard
  if ((mod === "transfer" || mod === "transfers") && (normalized.includes("vehicle") || normalized === "vehicle-class")) {
    return VehicleClassCard;
  }

  if (CARD_MAP[normalized]) {
    return CARD_MAP[normalized];
  }

  if (normalized.includes("hotel")) return HotelCard;
  if (normalized.includes("tour") || normalized.includes("activity")) return TourCard;
  if (normalized.includes("vehicle") || normalized.includes("car")) return VehicleCard;
  if (normalized.includes("restaurant") || normalized.includes("dining")) return RestaurantCard;
  if (normalized.includes("package") || normalized.includes("holiday")) return PackageCard;
  if (normalized.includes("visa")) return VisaCard;
  if (normalized.includes("route") || normalized.includes("transfer")) return RouteCard;
  if (normalized.includes("cruise") || normalized.includes("ship") || normalized.includes("sailing")) return CruiseCard;

  // Fallback based on module context
  if (mod === "hotel") return HotelCard;
  if (mod === "package") return PackageCard;
  if (mod === "restaurant") return RestaurantCard;
  if (mod === "visa") return VisaCard;
  if (mod === "transfer") return RouteCard;
  if (mod === "cruise") return CruiseCard;

  // Fallback to TourCard if unspecified
  return TourCard;
}
