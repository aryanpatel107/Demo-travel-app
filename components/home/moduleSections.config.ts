/**
 * Module Home Page Section Configuration
 *
 * Holds ONLY structure, layout, and API query parameters.
 * NEVER contains demo, mock, or hardcoded item data.
 * All items are dynamically fetched by <ModuleSection config={...} />.
 */

export type CardVariant =
  | "tour"
  | "package"
  | "flight"
  | "transfer"
  | "vehicle"
  | "route"
  | "hotel"
  | "visa"
  | "restaurant"
  | "cruise"
  | "destinationTile";

export type SectionLayout = "grid" | "row" | "tiles";

export interface SectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  apiEndpoint: string;
  queryParams?: Record<string, string | number | boolean>;
  cardVariant: CardVariant;
  layout: SectionLayout;
  maxItems?: number;
  hideWhenEmpty?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export interface ModulePageConfig {
  module: string;
  searchType:
    | "TRANSFER"
    | "TOUR"
    | "PACKAGE"
    | "FLIGHT"
    | "HOTEL"
    | "VISA"
    | "RESTAURANT"
    | "BUILDPACKAGE"
    | "CRUISE";
  trustPoints?: boolean;
  sections: SectionConfig[];
}

export const MODULE_SECTIONS_CONFIG: Record<string, ModulePageConfig> = {
  TRANSFER: {
    module: "TRANSFER",
    searchType: "TRANSFER",
    trustPoints: true,
    sections: [
      {
        id: "transfer-vehicles",
        title: "Our Vehicles",
        subtitle: "Chauffeur-driven sedans, Innova Crysta, Innova Hycross, Ertiga, Hiace, and luxury vans",
        apiEndpoint: "/api/vehicles",
        queryParams: { brand: "gujjutours" },
        cardVariant: "vehicle",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/transfers",
        viewAllLabel: "View All Vehicles →",
      },
      {
        id: "transfer-popular-routes",
        title: "Popular Routes",
        subtitle: "Fixed transparent fares with professional drivers, luggage assistance, and flight delay tracking",
        apiEndpoint: "/api/transfers",
        queryParams: { brand: "gujjutours" },
        cardVariant: "route",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/transfers",
        viewAllLabel: "All Transfer Routes →",
      },
    ],
  },

  TOUR: {
    module: "TOUR",
    searchType: "TOUR",
    sections: [
      {
        id: "tour-worldwide",
        title: "Top Things To Do Worldwide",
        subtitle: "Iconic sightseeing, skip-the-line attractions, and guided day excursions",
        apiEndpoint: "/api/tours",
        queryParams: { brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours",
        viewAllLabel: "View All Tours →",
      },
      {
        id: "tour-dubai",
        title: "Things to Do in Dubai",
        subtitle: "Desert safaris, Burj Khalifa observation decks, and luxury yacht cruises",
        apiEndpoint: "/api/tours",
        queryParams: { city: "Dubai", brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Dubai",
        viewAllLabel: "All Dubai Activities →",
      },
      {
        id: "tour-singapore",
        title: "Must-Do Activities in Singapore",
        subtitle: "Universal Studios Singapore, city tours, Gardens by the Bay, Night Safari & Sentosa",
        apiEndpoint: "/api/tours",
        queryParams: { city: "Singapore", brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Singapore",
        viewAllLabel: "All Singapore Activities →",
      },
      {
        id: "tour-bangkok",
        title: "Top Activities to Experience in Bangkok",
        subtitle: "Chao Phraya dinner cruises, Safari World, and historic temple walking tours",
        apiEndpoint: "/api/tours",
        queryParams: { city: "Bangkok", brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Bangkok",
        viewAllLabel: "All Bangkok Activities →",
      },
      {
        id: "tour-phuket",
        title: "Top Activities to Experience in Phuket",
        subtitle: "Phi Phi Island catamarans, James Bond Island day trips, and elephant sanctuaries",
        apiEndpoint: "/api/tours",
        queryParams: { city: "Phuket", brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Phuket",
        viewAllLabel: "All Phuket Activities →",
      },
      {
        id: "tour-trending",
        title: "Trending Activities",
        subtitle: "Top-rated excursions and day tours loved by fellow travelers this week",
        apiEndpoint: "/api/tours",
        queryParams: { sortBy: "rating", brand: "all" },
        cardVariant: "tour",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours",
        viewAllLabel: "Browse Trending →",
      },
    ],
  },

  PACKAGE: {
    module: "PACKAGE",
    searchType: "PACKAGE",
    sections: [
      {
        id: "pkg-destinations",
        title: "Top Trending Holiday Destinations",
        subtitle: "Explore iconic international getaways and Indian circuits curated for every traveler",
        apiEndpoint: "/api/destinations",
        queryParams: { brand: "all" },
        cardVariant: "destinationTile",
        layout: "tiles",
        maxItems: 12,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "View All Destinations →",
      },
      {
        id: "pkg-scenic",
        title: "Scenic Escapes Across India & Beyond",
        subtitle: "Breathtaking landscapes, hill stations, and tropical beaches across India and beyond",
        apiEndpoint: "/api/packages",
        queryParams: { destination: "Scenic", brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Scenic Escapes →",
      },
      {
        id: "pkg-spiritual",
        title: "Spiritual Escapes at Best Prices",
        subtitle: "Sacred pilgrimages: Dwarka-Somnath, Varanasi, Haridwar-Rishikesh, Char Dham, Puri, Tirupati, Ujjain & Amritsar",
        apiEndpoint: "/api/packages",
        queryParams: { destination: "Spiritual", brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Spiritual Escapes →",
      },
      {
        id: "pkg-visafree",
        title: "Discover Visa-Free Escapes",
        subtitle: "Effortless international holidays with visa-on-arrival or visa-free entry",
        apiEndpoint: "/api/packages",
        queryParams: { destination: "Visa-Free", brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Visa-Free Holidays →",
      },
      {
        id: "pkg-honeymoon",
        title: "Dream Honeymoon Getaways",
        subtitle: "Romantic couple retreats with candlelight dinners, private transfers, and luxury stays",
        apiEndpoint: "/api/packages",
        queryParams: { destination: "Honeymoon", brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Honeymoon Packages →",
      },
      {
        id: "pkg-explore",
        title: "Explore Packages",
        subtitle: "All-inclusive guided itineraries, 100% pure vegetarian & Jain meals, and seamless coordination",
        apiEndpoint: "/api/packages",
        queryParams: { brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Packages →",
      },
      {
        id: "pkg-dest-tiles",
        title: "Explore by Destination",
        subtitle: "Discover curated travel packages across premier worldwide travel destinations",
        apiEndpoint: "/api/destinations",
        queryParams: { brand: "gujjutours" },
        cardVariant: "destinationTile",
        layout: "tiles",
        maxItems: 12,
        hideWhenEmpty: true,
      },
    ],
  },

  FLIGHT: {
    module: "FLIGHT",
    searchType: "FLIGHT",
    sections: [
      {
        id: "flight-popular",
        title: "Popular Flight Routes",
        subtitle: "High-frequency commercial passenger routes with confirmed instant ticketing",
        apiEndpoint: "/api/flights",
        queryParams: { brand: "all" },
        cardVariant: "flight",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights",
        viewAllLabel: "All Flight Routes →",
      },
      {
        id: "flight-international",
        title: "Direct Flights to Dubai & Global Hubs",
        subtitle: "Non-stop commercial flights connecting Ahmedabad, Mumbai, and Delhi to Dubai International",
        apiEndpoint: "/api/flights",
        queryParams: { destination: "Dubai", brand: "all" },
        cardVariant: "flight",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights?destination=Dubai",
        viewAllLabel: "All Dubai Flights →",
      },
      {
        id: "flight-domestic",
        title: "Domestic Flights",
        subtitle: "High-demand metro routes connecting India's commercial & cultural hubs",
        apiEndpoint: "/api/flights",
        queryParams: { destination: "Domestic", brand: "all" },
        cardVariant: "flight",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights",
        viewAllLabel: "All Domestic Flights →",
      },
    ],
  },

  HOTEL: {
    module: "HOTEL",
    searchType: "HOTEL",
    sections: [
      {
        id: "hotel-dubai",
        title: "Top Curated Stays in Dubai",
        subtitle: "Handpicked luxury resorts, downtown city hotels, and beachside apartments",
        apiEndpoint: "/api/hotels",
        queryParams: { city: "Dubai", brand: "gujjutours" },
        cardVariant: "hotel",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/hotels?destination=Dubai",
        viewAllLabel: "View All Dubai Hotels →",
      },
      {
        id: "hotel-domestic",
        title: "Incredible Stays Across India",
        subtitle: "Heritage palaces, hill station villas, and business hotels",
        apiEndpoint: "/api/hotels",
        queryParams: { city: "India", brand: "gujjutours" },
        cardVariant: "hotel",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/hotels",
        viewAllLabel: "Explore Domestic Stays →",
      },
    ],
  },

  VISA: {
    module: "VISA",
    searchType: "VISA",
    sections: [
      {
        id: "visa-popular",
        title: "Your Journey Starts with a Visa",
        subtitle: "Fast-track tourist & business eVisa services with step-by-step document verification",
        apiEndpoint: "/api/visas",
        queryParams: { brand: "all" },
        cardVariant: "visa",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas",
        viewAllLabel: "All Visa Services →",
      },
      {
        id: "visa-uae",
        title: "UAE & Middle East Tourist Visas",
        subtitle: "Express 30-day & 60-day Dubai tourist visas delivered electronically with QR verification",
        apiEndpoint: "/api/visas",
        queryParams: { country: "United Arab Emirates", brand: "all" },
        cardVariant: "visa",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas?destination=United+Arab+Emirates",
        viewAllLabel: "All UAE Visa Options →",
      },
      {
        id: "visa-southeast-asia",
        title: "Southeast Asia Tourist Visas",
        subtitle: "Official electronic tourist visas for Singapore, Thailand, Malaysia, Vietnam & Bali",
        apiEndpoint: "/api/visas",
        queryParams: { country: "Singapore", brand: "all" },
        cardVariant: "visa",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas",
        viewAllLabel: "All Southeast Asia Visas →",
      },
    ],
  },

  RESTAURANT: {
    module: "RESTAURANT",
    searchType: "RESTAURANT",
    sections: [
      {
        id: "restaurant-all",
        title: "Explore Amazing Restaurants",
        subtitle: "Curated pure vegetarian and Jain-friendly dining spots loved by Indian travelers worldwide",
        apiEndpoint: "/api/restaurants",
        queryParams: { brand: "all" },
        cardVariant: "restaurant",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants",
        viewAllLabel: "All Verified Restaurants →",
      },
      {
        id: "restaurant-dubai",
        title: "Pure Vegetarian & Jain Dining in Dubai",
        subtitle: "Royal Gujarati & Rajasthani thalis, Kathiyawadi cuisine, and street chaat across Karama, Bur Dubai & Marina",
        apiEndpoint: "/api/restaurants",
        queryParams: { city: "Dubai", brand: "all" },
        cardVariant: "restaurant",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants?city=Dubai",
        viewAllLabel: "All Dubai Restaurants →",
      },
      {
        id: "restaurant-bangkok",
        title: "Indian & Vegetarian Dining in Bangkok",
        subtitle: "Authentic North Indian curries, sattvik thalis, and Jain meals across Bangkok and Phuket",
        apiEndpoint: "/api/restaurants",
        queryParams: { city: "Bangkok", brand: "all" },
        cardVariant: "restaurant",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants?city=Bangkok",
        viewAllLabel: "All Bangkok Dining →",
      },
    ],
  },

  BUILDPACKAGE: {
    module: "BUILDPACKAGE",
    searchType: "BUILDPACKAGE",
    sections: [
      {
        id: "buildpackage-popular",
        title: "Custom Tailor-Made Itineraries",
        subtitle: "Combine handpicked stays, private airport transfers, and top-rated day tours into one booking",
        apiEndpoint: "/api/buildpackage",
        queryParams: { brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/build-package",
        viewAllLabel: "Open Package Builder →",
      },
      {
        id: "buildpackage-dubai",
        title: "Custom Dubai Itineraries",
        subtitle: "Curated Dubai combinations featuring 4★/5★ hotels, Burj Khalifa tickets, and desert safari",
        apiEndpoint: "/api/buildpackage",
        queryParams: { city: "Dubai", brand: "all" },
        cardVariant: "package",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/build-package?destination=Dubai",
        viewAllLabel: "Build Dubai Package →",
      },
    ],
  },

  CRUISE: {
    module: "CRUISE",
    searchType: "CRUISE",
    sections: [
      {
        id: "cruise-all",
        title: "Popular Cruise Sailings",
        subtitle: "Top-rated international luxury ocean liners, backwater houseboats, and scenic bay cruises",
        apiEndpoint: "/api/cruises",
        queryParams: { brand: "all" },
        cardVariant: "cruise",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises",
        viewAllLabel: "All Cruise Sailings →",
      },
      {
        id: "cruise-dubai",
        title: "Dubai & Arabian Gulf Cruises",
        subtitle: "Dhow dinner cruises, luxury yachts, and Costa & MSC Arabian Gulf sailings from Dubai",
        apiEndpoint: "/api/cruises",
        queryParams: { city: "Dubai", brand: "all" },
        cardVariant: "cruise",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises?destination=Dubai",
        viewAllLabel: "All Dubai Cruises →",
      },
      {
        id: "cruise-singapore",
        title: "Singapore & Southeast Asia Cruises",
        subtitle: "Royal Caribbean Spectrum of the Seas & Resorts World Cruises across Malaysia & Thailand",
        apiEndpoint: "/api/cruises",
        queryParams: { city: "Singapore", brand: "all" },
        cardVariant: "cruise",
        layout: "grid",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises?destination=Singapore",
        viewAllLabel: "All Southeast Asia Cruises →",
      },
    ],
  },
};

/**
 * Cross-sell package sections rendered before the footer on all module pages.
 * Strictly driven by the Packages API with query parameters.
 */
export const CROSS_SELL_SECTIONS: SectionConfig[] = [
  {
    id: "cross-sell-dubai",
    title: "Dubai Packages",
    subtitle: "Desert safaris, futuristic skylines, and world-class luxury stays",
    apiEndpoint: "/api/packages",
    queryParams: { destination: "Dubai", brand: "gujjutours" },
    cardVariant: "package",
    layout: "grid",
    maxItems: 4,
    hideWhenEmpty: true,
    viewAllHref: "/packages?destination=Dubai",
    viewAllLabel: "View All Dubai Packages →",
  },
  {
    id: "cross-sell-jain",
    title: "Jain & Pure Veg Packages",
    subtitle: "Customized pure vegetarian meals, Jain Maharaj dining, and sacred pilgrimage routes",
    apiEndpoint: "/api/packages",
    queryParams: { destination: "Jain", brand: "gujjutours" },
    cardVariant: "package",
    layout: "grid",
    maxItems: 4,
    hideWhenEmpty: true,
    viewAllHref: "/packages?destination=Jain",
    viewAllLabel: "View All Jain Packages →",
  },
  {
    id: "cross-sell-international",
    title: "International Packages",
    subtitle: "Handcrafted voyages across Southeast Asia, the Far East, and tropical islands",
    apiEndpoint: "/api/packages",
    queryParams: { destination: "International", brand: "gujjutours" },
    cardVariant: "package",
    layout: "grid",
    maxItems: 4,
    hideWhenEmpty: true,
    viewAllHref: "/packages?destination=International",
    viewAllLabel: "View All International Packages →",
  },
  {
    id: "cross-sell-domestic",
    title: "Domestic Packages",
    subtitle: "Scenic hill retreats, backwaters, royal palaces, and sacred Jyotirlinga shrines",
    apiEndpoint: "/api/packages",
    queryParams: { destination: "Domestic", brand: "gujjutours" },
    cardVariant: "package",
    layout: "grid",
    maxItems: 4,
    hideWhenEmpty: true,
    viewAllHref: "/packages?destination=Domestic",
    viewAllLabel: "View All Domestic Packages →",
  },
];
