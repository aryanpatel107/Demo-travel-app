import { NextRequest, NextResponse } from "next/server";

export interface FilterGroupConfig {
  key: string;
  label: string;
  type: "multiselect" | "singleselect" | "range" | "search" | "boolean";
  paramName: string;
  facetKey?: string;
  placeholder?: string;
}

export interface SortOptionConfig {
  value: string;
  label: string;
}

export interface ModuleResultsConfig {
  module: string;
  title: string;
  singularName: string;
  cardType: string;
  layoutMode: "grid" | "list" | "rows";
  endpoint: string;
  facetsEndpoint: string;
  sortOptions: SortOptionConfig[];
  filterGroups: FilterGroupConfig[];
}

const MODULE_CONFIGS: Record<string, ModuleResultsConfig> = {
  HOTEL: {
    module: "HOTEL",
    title: "Hotels in",
    singularName: "hotel",
    cardType: "HotelResultCard",
    layoutMode: "grid",
    endpoint: "/api/hotels",
    facetsEndpoint: "/api/hotels/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "price_desc", label: "Price: High to Low" },
      { value: "rating", label: "Guest Rating" },
    ],
    filterGroups: [
      {
        key: "landmark",
        label: "Search by Landmark",
        type: "search",
        paramName: "landmark",
        placeholder: "Search by hotel name or landmark...",
      },
      {
        key: "price",
        label: "Price per Night",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
      {
        key: "stars",
        label: "Star Rating",
        type: "multiselect",
        paramName: "stars",
        facetKey: "stars",
      },
      {
        key: "types",
        label: "Property Type",
        type: "multiselect",
        paramName: "types",
        facetKey: "propertyTypes",
      },
      {
        key: "refundable",
        label: "Booking Policy",
        type: "boolean",
        paramName: "refundable",
        facetKey: "bookingPolicy",
      },
      {
        key: "meal",
        label: "Meal Plan",
        type: "singleselect",
        paramName: "meal",
        facetKey: "mealPlans",
      },
      {
        key: "amenities",
        label: "Amenities",
        type: "multiselect",
        paramName: "amenities",
        facetKey: "amenities",
      },
      {
        key: "minRating",
        label: "Guest Rating",
        type: "singleselect",
        paramName: "minRating",
        facetKey: "guestRatings",
      },
    ],
  },
  TOUR: {
    module: "TOUR",
    title: "Tours & Experiences in",
    singularName: "tour",
    cardType: "TourCard",
    layoutMode: "grid",
    endpoint: "/api/tours",
    facetsEndpoint: "/api/tours/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "price_desc", label: "Price: High to Low" },
      { value: "rating", label: "Top Rated" },
      { value: "reviews", label: "Most Popular" },
    ],
    filterGroups: [
      {
        key: "q",
        label: "Search Tours",
        type: "search",
        paramName: "q",
        placeholder: "Search experiences or attractions...",
      },
      {
        key: "category",
        label: "Categories",
        type: "multiselect",
        paramName: "category",
        facetKey: "categories",
      },
      {
        key: "duration",
        label: "Duration",
        type: "multiselect",
        paramName: "duration",
        facetKey: "durations",
      },
      {
        key: "price",
        label: "Price per Person",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
      {
        key: "minRating",
        label: "Minimum Rating",
        type: "singleselect",
        paramName: "minRating",
        facetKey: "ratings",
      },
    ],
  },
  PACKAGE: {
    module: "PACKAGE",
    title: "Holiday Packages in",
    singularName: "package",
    cardType: "PackageCard",
    layoutMode: "grid",
    endpoint: "/api/packages",
    facetsEndpoint: "/api/packages/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "price_desc", label: "Price: High to Low" },
      { value: "rating", label: "Top Rated" },
      { value: "duration", label: "Duration: Longest" },
    ],
    filterGroups: [
      {
        key: "q",
        label: "Search Packages",
        type: "search",
        paramName: "q",
        placeholder: "Search holiday packages...",
      },
      {
        key: "nights",
        label: "Duration (Nights)",
        type: "multiselect",
        paramName: "nights",
        facetKey: "nightsOptions",
      },
      {
        key: "theme",
        label: "Themes & Badges",
        type: "multiselect",
        paramName: "theme",
        facetKey: "categories",
      },
      {
        key: "price",
        label: "Price per Person",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
      {
        key: "minRating",
        label: "Minimum Rating",
        type: "singleselect",
        paramName: "minRating",
        facetKey: "ratings",
      },
    ],
  },
  TRANSFER: {
    module: "TRANSFER",
    title: "Transfer Options for",
    singularName: "vehicle",
    cardType: "VehicleOptionCard",
    layoutMode: "rows",
    endpoint: "/api/transfers/search",
    facetsEndpoint: "/api/transfers/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "capacity", label: "Capacity: High to Low" },
    ],
    filterGroups: [
      {
        key: "category",
        label: "Vehicle Category",
        type: "multiselect",
        paramName: "category",
        facetKey: "categories",
      },
      {
        key: "seats",
        label: "Seats (Minimum)",
        type: "multiselect",
        paramName: "seats",
        facetKey: "seatOptions",
      },
      {
        key: "price",
        label: "Price Range",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
      {
        key: "freeCancellation",
        label: "Free Cancellation",
        type: "boolean",
        paramName: "freeCancellation",
        facetKey: "freeCancellation",
      },
      {
        key: "meetAndGreet",
        label: "Meet & Greet",
        type: "boolean",
        paramName: "meetAndGreet",
        facetKey: "meetAndGreet",
      },
    ],
  },
  FLIGHT: {
    module: "FLIGHT",
    title: "Flights to",
    singularName: "flight",
    cardType: "FlightResultRow",
    layoutMode: "rows",
    endpoint: "/api/flights",
    facetsEndpoint: "/api/flights/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "price_desc", label: "Price: High to Low" },
      { value: "duration", label: "Shortest Duration" },
    ],
    filterGroups: [
      {
        key: "stops",
        label: "Stops",
        type: "multiselect",
        paramName: "stops",
        facetKey: "stops",
      },
      {
        key: "airlines",
        label: "Airlines",
        type: "multiselect",
        paramName: "airlines",
        facetKey: "airlines",
      },
      {
        key: "departureTime",
        label: "Departure Time",
        type: "multiselect",
        paramName: "departureTime",
        facetKey: "departureTimeBands",
      },
      {
        key: "arrivalTime",
        label: "Arrival Time",
        type: "multiselect",
        paramName: "arrivalTime",
        facetKey: "arrivalTimeBands",
      },
      {
        key: "price",
        label: "Price per Passenger",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
    ],
  },
  VISA: {
    module: "VISA",
    title: "Visa Services for",
    singularName: "visa",
    cardType: "VisaCard",
    layoutMode: "grid",
    endpoint: "/api/visas",
    facetsEndpoint: "/api/visas/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "processing", label: "Fastest Processing" },
    ],
    filterGroups: [
      {
        key: "country",
        label: "Country",
        type: "search",
        paramName: "country",
        placeholder: "Search country...",
      },
      {
        key: "entryType",
        label: "Entry Type",
        type: "multiselect",
        paramName: "entryType",
        facetKey: "entryTypes",
      },
    ],
  },
  RESTAURANT: {
    module: "RESTAURANT",
    title: "Restaurants in",
    singularName: "restaurant",
    cardType: "RestaurantCard",
    layoutMode: "grid",
    endpoint: "/api/restaurants",
    facetsEndpoint: "/api/restaurants/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "rating", label: "Highest Rated" },
      { value: "price_asc", label: "Price: Low to High" },
    ],
    filterGroups: [
      {
        key: "cuisine",
        label: "Cuisine",
        type: "multiselect",
        paramName: "cuisine",
        facetKey: "cuisines",
      },
      {
        key: "dietary",
        label: "Dietary Preferences",
        type: "multiselect",
        paramName: "dietary",
        facetKey: "dietaryOptions",
      },
      {
        key: "priceLevel",
        label: "Price Level",
        type: "multiselect",
        paramName: "priceLevel",
        facetKey: "priceLevels",
      },
      {
        key: "minRating",
        label: "Rating",
        type: "singleselect",
        paramName: "minRating",
        facetKey: "ratings",
      },
    ],
  },
  CRUISE: {
    module: "CRUISE",
    title: "Cruises & Sailings to",
    singularName: "cruise",
    cardType: "CruiseCard",
    layoutMode: "grid",
    endpoint: "/api/cruises",
    facetsEndpoint: "/api/cruises/facets",
    sortOptions: [
      { value: "recommended", label: "Recommended" },
      { value: "price_asc", label: "Price: Low to High" },
      { value: "price_desc", label: "Price: High to Low" },
      { value: "duration", label: "Duration" },
    ],
    filterGroups: [
      {
        key: "duration",
        label: "Duration",
        type: "multiselect",
        paramName: "duration",
        facetKey: "durations",
      },
      {
        key: "port",
        label: "Departure Port",
        type: "multiselect",
        paramName: "port",
        facetKey: "ports",
      },
      {
        key: "price",
        label: "Cabin Price",
        type: "range",
        paramName: "price",
        facetKey: "priceRange",
      },
    ],
  },
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const normalized = (module || "HOTEL").toUpperCase();

  const config = MODULE_CONFIGS[normalized] || MODULE_CONFIGS.HOTEL;
  return NextResponse.json(config);
}
