/**
 * Module Home Configuration
 * Structure ONLY - Contains NO demo, mock, fallback, or hardcoded items.
 * All items rendered in sections are dynamically fetched from existing API endpoints.
 */

export type LayoutType = "grid" | "row" | "tiles" | "linkList";

export type CardVariant =
  | "vehicle"
  | "route"
  | "transfer"
  | "tour"
  | "package"
  | "flight"
  | "hotel"
  | "visa"
  | "restaurant"
  | "cruise"
  | "destinationTile";

export interface SectionConfig {
  id: string;
  title: string;
  subtitle?: string;
  endpoint: string;
  params?: Record<string, string | number | boolean>;
  layout: LayoutType;
  cardVariant: CardVariant;
  maxItems?: number;
  hideWhenEmpty?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export interface SearchFieldConfig {
  name: string;
  label: string;
  type: "autocomplete" | "date" | "dateRange" | "time" | "stepper" | "select" | "toggle" | "text";
  placeholder?: string;
  defaultValue?: string | number | boolean;
  options?: Array<{ label: string; value: string }>;
  quickPills?: string[];
}

export interface TrustPillar {
  icon: string;
  title: string;
  description: string;
}

export interface ModuleHomeConfig {
  module: string;
  title: string;
  subtitle: string;
  searchActionUrl: string;
  searchFields: SearchFieldConfig[];
  trustPillars?: TrustPillar[];
  sections: SectionConfig[];
}

export const MODULE_HOME_CONFIGS: Record<string, ModuleHomeConfig> = {
  TRANSFER: {
    module: "TRANSFER",
    title: "Chauffeur Airport & Intercity Transfers",
    subtitle: "Reliable airport pickups, highway cabs, and luxury chauffeur vans with fixed transparent fares",
    searchActionUrl: "/transfers",
    searchFields: [
      {
        name: "pickup",
        label: "Pickup Location",
        type: "autocomplete",
        placeholder: "Enter airport, hotel or city",
        defaultValue: "",
      },
      {
        name: "drop",
        label: "Drop-off Destination",
        type: "autocomplete",
        placeholder: "Enter destination address",
        defaultValue: "",
      },
      {
        name: "date",
        label: "Pickup Date",
        type: "date",
        defaultValue: "",
      },
      {
        name: "time",
        label: "Pickup Time",
        type: "time",
        defaultValue: "10:00",
      },
      {
        name: "vehicleType",
        label: "Vehicle Type",
        type: "select",
        defaultValue: "All",
        options: [
          { label: "All Vehicles", value: "All" },
          { label: "Sedan", value: "Sedan" },
          { label: "MPV / SUV", value: "MPV" },
          { label: "Van / Minibus", value: "Van" },
          { label: "Luxury", value: "Luxury" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "🛡️",
        title: "Reliable Transfers",
        description: "Professional chauffeurs, flight delay tracking, and 60 minutes free airport wait time.",
      },
      {
        icon: "🏷️",
        title: "Best Price Guarantee",
        description: "Fixed transparent fares including fuel, highway tolls, driver allowances, and taxes.",
      },
      {
        icon: "💬",
        title: "24/7 Assistance",
        description: "Round-the-clock WhatsApp support and instant live chauffeur dispatch coordination.",
      },
    ],
    sections: [
      {
        id: "transfer-vehicles",
        title: "Our Vehicles",
        subtitle: "Chauffeur-driven sedans, Innova Crysta, Innova Hycross, Ertiga, Hiace, and luxury vans",
        endpoint: "/api/vehicles",
        params: { brand: "gujjutours" },
        layout: "grid",
        cardVariant: "vehicle",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/transfers",
        viewAllLabel: "View All Vehicles →",
      },
      {
        id: "transfer-popular-routes",
        title: "Popular Routes",
        subtitle: "Fixed transparent fares with professional drivers, luggage assistance, and flight delay tracking",
        endpoint: "/api/transfers",
        params: { brand: "gujjutours" },
        layout: "grid",
        cardVariant: "route",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/transfers",
        viewAllLabel: "All Transfer Routes →",
      },
    ],
  },
  TOUR: {
    module: "TOUR",
    title: "Top Tourist Attractions & Experiences",
    subtitle: "Curated sightseeing tours, iconic theme parks, desert adventures, and skip-the-line attraction tickets",
    searchActionUrl: "/tours",
    searchFields: [
      {
        name: "destination",
        label: "Destination or Activity",
        type: "autocomplete",
        placeholder: "Search destinations & experiences (e.g. Dubai, Desert Safari, Universal Studios)...",
        defaultValue: "",
        quickPills: ["All", "Dubai", "Abu Dhabi", "Singapore", "Bangkok", "Phuket"],
      },
    ],
    trustPillars: [
      {
        icon: "⚡",
        title: "Instant Confirmation",
        description: "Official digital e-tickets delivered straight to your email & WhatsApp immediately after booking.",
      },
      {
        icon: "🏷️",
        title: "Best Price Guarantee",
        description: "Direct negotiated rates with licensed tour operators and zero hidden credit card booking fees.",
      },
      {
        icon: "⭐",
        title: "Handpicked Experiences",
        description: "Expert local guides, air-conditioned transfers, and flexible cancellation on iconic attractions.",
      },
    ],
    sections: [
      {
        id: "tour-worldwide",
        title: "Top Things To Do Worldwide",
        subtitle: "Curated iconic sightseeing, skip-the-line attractions, and guided day excursions",
        endpoint: "/api/tours",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours",
        viewAllLabel: "View All Tours →",
      },
      {
        id: "tour-dubai",
        title: "Things to Do in Dubai",
        subtitle: "Desert safaris, Burj Khalifa observation decks, and luxury yacht cruises",
        endpoint: "/api/tours",
        params: { city: "Dubai", brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Dubai",
        viewAllLabel: "All Dubai Activities →",
      },
      {
        id: "tour-singapore",
        title: "Must-Do Activities in Singapore",
        subtitle: "Universal Studios Singapore, city tours, Gardens by the Bay, Night Safari & Sentosa",
        endpoint: "/api/tours",
        params: { city: "Singapore", brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Singapore",
        viewAllLabel: "All Singapore Activities →",
      },
      {
        id: "tour-bangkok",
        title: "Top Activities to Experience in Bangkok",
        subtitle: "Chao Phraya dinner cruises, Safari World, and historic temple walking tours",
        endpoint: "/api/tours",
        params: { city: "Bangkok", brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Bangkok",
        viewAllLabel: "All Bangkok Activities →",
      },
      {
        id: "tour-phuket",
        title: "Top Activities to Experience in Phuket",
        subtitle: "Phi Phi Island catamarans, James Bond Island day trips, and elephant sanctuaries",
        endpoint: "/api/tours",
        params: { city: "Phuket", brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours?destination=Phuket",
        viewAllLabel: "All Phuket Activities →",
      },
      {
        id: "tour-trending",
        title: "Trending Activities",
        subtitle: "Top-rated excursions and day tours loved by fellow travelers this week",
        endpoint: "/api/tours",
        params: { sortBy: "rating", brand: "all" },
        layout: "grid",
        cardVariant: "tour",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/tours",
        viewAllLabel: "Browse Trending →",
      },
    ],
  },
  PACKAGE: {
    module: "PACKAGE",
    title: "Curated Holiday Packages for Every Budget",
    subtitle: "Customized holiday packages with luxury stays, sightseeing, private airport transfers, and 100% vegetarian culinary arrangements",
    searchActionUrl: "/packages",
    searchFields: [
      {
        name: "destination",
        label: "Where to?",
        type: "autocomplete",
        placeholder: "Search destinations (e.g. Dubai, Bali, Kashmir, Kerala, Vietnam)...",
        defaultValue: "",
        quickPills: ["All", "Dubai", "Bali", "Kashmir", "Kerala", "Maldives", "Vietnam"],
      },
      {
        name: "duration",
        label: "Duration",
        type: "select",
        defaultValue: "All",
        options: [
          { label: "All Durations", value: "All" },
          { label: "3 - 5 Nights", value: "short" },
          { label: "6 - 8 Nights", value: "medium" },
          { label: "9+ Nights", value: "long" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "✨",
        title: "Customized Itineraries",
        description: "Personalize every hotel, transfer, and day tour to match your family's travel pace.",
      },
      {
        icon: "🏷️",
        title: "All-Inclusive Pricing",
        description: "Clear transparent packages covering 4★/5★ hotels, daily breakfast, luxury transfers, and entry passes.",
      },
      {
        icon: "🥗",
        title: "Pure Veg & Jain Meals",
        description: "Guaranteed Jain & 100% vegetarian culinary arrangements across all international tours.",
      },
    ],
    sections: [
      {
        id: "pkg-destinations",
        title: "Top Trending Holiday Destinations",
        subtitle: "Explore iconic international getaways and Indian circuits curated for every traveler",
        endpoint: "/api/destinations",
        params: { brand: "all" },
        layout: "tiles",
        cardVariant: "destinationTile",
        maxItems: 12,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "View All Destinations →",
      },
      {
        id: "pkg-scenic",
        title: "Scenic Escapes Across India & Beyond",
        subtitle: "Breathtaking mountain valleys, backwaters, and pristine hill retreats",
        endpoint: "/api/packages",
        params: { destination: "Scenic", brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Scenic Escapes →",
      },
      {
        id: "pkg-spiritual",
        title: "Spiritual Escapes at Best Prices",
        subtitle: "Sacred pilgrimages: Dwarka, Somnath, Varanasi, Haridwar, Char Dham & Amritsar",
        endpoint: "/api/packages",
        params: { destination: "Spiritual", brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Spiritual Escapes →",
      },
      {
        id: "pkg-visafree",
        title: "Discover Visa-Free Escapes",
        subtitle: "Effortless international holidays with visa-on-arrival or visa-free entry",
        endpoint: "/api/packages",
        params: { destination: "Visa-Free", brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Visa-Free Holidays →",
      },
      {
        id: "pkg-honeymoon",
        title: "Dream Honeymoon Getaways",
        subtitle: "Romance awaits in private overwater villas, secluded hill retreats, and candlelit dinners",
        endpoint: "/api/packages",
        params: { destination: "Honeymoon", brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "All Honeymoon Escapes →",
      },
      {
        id: "pkg-all",
        title: "Explore Packages",
        subtitle: "Complete catalog of curated all-inclusive holiday itineraries with verified hotels and chauffeur transfers",
        endpoint: "/api/packages",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/packages",
        viewAllLabel: "Browse All Packages →",
      },
    ],
  },
  FLIGHT: {
    module: "FLIGHT",
    title: "Book Commercial & International Flights",
    subtitle: "Find guaranteed lowest airfares, non-stop routes, instant digital e-tickets, and 24/7 passenger coordination",
    searchActionUrl: "/flights",
    searchFields: [
      {
        name: "origin",
        label: "Flying From",
        type: "autocomplete",
        placeholder: "Origin airport or city (e.g. Ahmedabad AMD, Mumbai BOM)...",
        defaultValue: "Ahmedabad (AMD)",
        quickPills: ["Ahmedabad (AMD)", "Mumbai (BOM)", "Delhi (DEL)", "Dubai (DXB)", "London (LHR)"],
      },
      {
        name: "destination",
        label: "Flying To",
        type: "autocomplete",
        placeholder: "Destination airport or city (e.g. Dubai DXB, London LHR)...",
        defaultValue: "Dubai (DXB)",
        quickPills: ["Dubai (DXB)", "London (LHR)", "Kuala Lumpur (KUL)", "Singapore (SIN)"],
      },
      {
        name: "depart",
        label: "Departure Date",
        type: "date",
        defaultValue: "",
      },
      {
        name: "cabinClass",
        label: "Cabin Class",
        type: "select",
        defaultValue: "Economy",
        options: [
          { label: "Economy", value: "Economy" },
          { label: "Premium Economy", value: "Premium" },
          { label: "Business Class", value: "Business" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "⚡",
        title: "Instant Ticketing",
        description: "Official PNR & airline e-ticket issued directly to your email and WhatsApp within minutes.",
      },
      {
        icon: "🏷️",
        title: "No Hidden Fees",
        description: "Transparent all-inclusive fares with zero surprise convenience charges at final checkout.",
      },
      {
        icon: "💬",
        title: "24/7 Flight Support",
        description: "Dedicated travel desk for flight schedule changes, baggage queries, and web check-in.",
      },
      {
        icon: "🛡️",
        title: "Best Fare Guarantee",
        description: "Direct contracted airline inventory with price-match protection on commercial routes.",
      },
    ],
    sections: [
      {
        id: "flight-popular",
        title: "Popular Flight Routes",
        subtitle: "High-frequency commercial passenger routes with confirmed instant ticketing",
        endpoint: "/api/flights",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "flight",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights",
        viewAllLabel: "All Flight Routes →",
      },
      {
        id: "flight-international",
        title: "Direct Flights to Dubai & Global Hubs",
        subtitle: "Non-stop commercial flights connecting Ahmedabad, Mumbai, and Delhi to Dubai International",
        endpoint: "/api/flights",
        params: { destination: "Dubai", brand: "all" },
        layout: "grid",
        cardVariant: "flight",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights?destination=Dubai",
        viewAllLabel: "All Dubai Flights →",
      },
      {
        id: "flight-domestic",
        title: "Domestic Flights",
        subtitle: "High-demand metro routes connecting India's commercial and regional airports",
        endpoint: "/api/flights",
        params: { destination: "Domestic", brand: "all" },
        layout: "grid",
        cardVariant: "flight",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/flights",
        viewAllLabel: "All Domestic Routes →",
      },
    ],
  },
  VISA: {
    module: "VISA",
    title: "Express Tourist & Business E-Visas",
    subtitle: "Fast-track document pre-screening, verified embassy submissions, and 99.4% guaranteed approval rate",
    searchActionUrl: "/visas",
    searchFields: [
      {
        name: "destination",
        label: "Destination Country",
        type: "autocomplete",
        placeholder: "Select destination (e.g. United Arab Emirates, Singapore, Thailand)...",
        defaultValue: "All",
        quickPills: [
          "All",
          "United Arab Emirates",
          "Singapore",
          "Thailand",
          "Malaysia",
          "Vietnam",
          "Sri Lanka",
          "Indonesia",
          "Japan",
        ],
      },
      {
        name: "nationality",
        label: "Citizen Of",
        type: "select",
        defaultValue: "India",
        options: [
          { label: "India (Indian Citizen)", value: "India" },
          { label: "United Arab Emirates", value: "UAE" },
          { label: "United Kingdom", value: "UK" },
          { label: "United States", value: "USA" },
        ],
      },
      {
        name: "livingCountry",
        label: "Living In",
        type: "select",
        defaultValue: "India",
        options: [
          { label: "India", value: "India" },
          { label: "United Arab Emirates", value: "UAE" },
          { label: "United Kingdom", value: "UK" },
          { label: "United States", value: "USA" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "🛡️",
        title: "99.4% Approval Rate",
        description: "Expert document pre-screening and embassy compliance checking before submission.",
      },
      {
        icon: "⚡",
        title: "Express Processing",
        description: "Fast-track tourist & business eVisa issuance within 24 to 72 hours for eligible countries.",
      },
      {
        icon: "📋",
        title: "100% Paperless Digital",
        description: "Simple online document uploads, smartphone photo review, and dedicated visa managers.",
      },
      {
        icon: "🏷️",
        title: "No Hidden Government Fees",
        description: "All-inclusive transparent pricing covering all embassy fees, taxes, and service charges.",
      },
    ],
    sections: [
      {
        id: "visa-popular",
        title: "Your Journey Starts with a Visa",
        subtitle: "Fast-track tourist & business eVisa services with step-by-step document verification",
        endpoint: "/api/visas",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "visa",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas",
        viewAllLabel: "All Visa Services →",
      },
      {
        id: "visa-uae",
        title: "UAE & Middle East Tourist Visas",
        subtitle: "Express 30-day & 60-day Dubai tourist visas delivered electronically with QR verification",
        endpoint: "/api/visas",
        params: { country: "United Arab Emirates", brand: "all" },
        layout: "grid",
        cardVariant: "visa",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas?destination=United+Arab+Emirates",
        viewAllLabel: "All UAE Visa Options →",
      },
      {
        id: "visa-southeast-asia",
        title: "Southeast Asia Tourist Visas",
        subtitle: "Official electronic tourist visas for Singapore, Thailand, Malaysia, Vietnam & Bali",
        endpoint: "/api/visas",
        params: { country: "Singapore", brand: "all" },
        layout: "grid",
        cardVariant: "visa",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/visas",
        viewAllLabel: "All Southeast Asia Visas →",
      },
    ],
  },
  RESTAURANT: {
    module: "RESTAURANT",
    title: "Discover Pure Veg & Jain Friendly Dining",
    subtitle: "Handpicked authentic Indian restaurants, Gujarati thalis, and certified Jain Maharaj kitchens worldwide",
    searchActionUrl: "/restaurants",
    searchFields: [
      {
        name: "city",
        label: "City / Destination",
        type: "autocomplete",
        placeholder: "Select city (e.g. Dubai, Bangkok, Singapore)...",
        defaultValue: "All",
        quickPills: ["All", "Dubai", "Bangkok", "Singapore", "Bali", "Kuala Lumpur"],
      },
      {
        name: "cuisine",
        label: "Cuisine & Dietary",
        type: "select",
        defaultValue: "All",
        options: [
          { label: "All Cuisines", value: "All" },
          { label: "100% Pure Vegetarian", value: "Pure Vegetarian" },
          { label: "Jain Dining (No Root Veg)", value: "Jain" },
          { label: "Gujarati & Rajasthani Thali", value: "Thali" },
          { label: "Indian Chaat & Sweets", value: "Chaat" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "🌿",
        title: "100% Pure Vegetarian",
        description: "Strictly verified pure vegetarian dining with zero meat, seafood, or egg contamination.",
      },
      {
        icon: "🥗",
        title: "Authentic Jain Maharaj Kitchens",
        description: "No root vegetables, no onion, and no garlic prepared under traditional religious guidelines.",
      },
      {
        icon: "⭐",
        title: "Verified Family Reviews",
        description: "Genuine dining reviews and ratings from fellow Indian tourists and families.",
      },
      {
        icon: "📍",
        title: "Prime Tourist Locations",
        description: "Conveniently situated near downtown attractions, shopping malls, and metro stations.",
      },
    ],
    sections: [
      {
        id: "restaurant-all",
        title: "Explore Amazing Restaurants",
        subtitle: "Curated pure vegetarian and Jain-friendly dining spots loved by Indian travelers worldwide",
        endpoint: "/api/restaurants",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "restaurant",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants",
        viewAllLabel: "All Verified Restaurants →",
      },
      {
        id: "restaurant-dubai",
        title: "Pure Vegetarian & Jain Dining in Dubai",
        subtitle: "Royal Gujarati & Rajasthani thalis, Kathiyawadi cuisine, and street chaat across Karama, Bur Dubai & Marina",
        endpoint: "/api/restaurants",
        params: { city: "Dubai", brand: "all" },
        layout: "grid",
        cardVariant: "restaurant",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants?city=Dubai",
        viewAllLabel: "All Dubai Restaurants →",
      },
      {
        id: "restaurant-bangkok",
        title: "Indian & Vegetarian Dining in Bangkok",
        subtitle: "Authentic North Indian curries, sattvik thalis, and Jain meals across Bangkok and Phuket",
        endpoint: "/api/restaurants",
        params: { city: "Bangkok", brand: "all" },
        layout: "grid",
        cardVariant: "restaurant",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/restaurants?city=Bangkok",
        viewAllLabel: "All Bangkok Dining →",
      },
    ],
  },
  BUILDPACKAGE: {
    module: "BUILDPACKAGE",
    title: "Custom Tailor-Made Holiday Packages",
    subtitle: "Design your dream vacation step-by-step: select handpicked hotels, private airport transfers, and daily sightseeing",
    searchActionUrl: "/build-package",
    searchFields: [
      {
        name: "destination",
        label: "Destination",
        type: "autocomplete",
        placeholder: "Select destination (e.g. Dubai, Singapore, Bali)...",
        defaultValue: "Dubai",
        quickPills: ["Dubai", "Singapore", "Bali", "Bangkok", "Kashmir", "Kerala", "Maldives"],
      },
      {
        name: "nights",
        label: "Duration",
        type: "select",
        defaultValue: "4",
        options: [
          { label: "3 Nights / 4 Days", value: "3" },
          { label: "4 Nights / 5 Days", value: "4" },
          { label: "5 Nights / 6 Days", value: "5" },
          { label: "6 Nights / 7 Days", value: "6" },
          { label: "7+ Nights", value: "7" },
        ],
      },
      {
        name: "guests",
        label: "Travelers",
        type: "select",
        defaultValue: "2 Adults",
        options: [
          { label: "1 Adult", value: "1 Adult" },
          { label: "2 Adults", value: "2 Adults" },
          { label: "2 Adults, 1 Child", value: "2 Adults, 1 Child" },
          { label: "Family (4+ Pax)", value: "Family" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "🛠️",
        title: "100% Tailor-Made Freedom",
        description: "Choose and swap hotels, vehicles, and daily sightseeing freely to suit your travel pace.",
      },
      {
        icon: "⚡",
        title: "Instant Dynamic Pricing",
        description: "Automatic real-time bundled calculation with exclusive package discount savings.",
      },
      {
        icon: "🥗",
        title: "Pure Veg & Jain Guarantee",
        description: "Seamless dietary coordination across hotels, restaurant transfers, and day excursions.",
      },
      {
        icon: "🤝",
        title: "Single Checkout & Concierge",
        description: "One consolidated itinerary, instant digital voucher, and 24/7 dedicated trip support.",
      },
    ],
    sections: [
      {
        id: "buildpackage-popular",
        title: "Custom Tailor-Made Itineraries",
        subtitle: "Combine handpicked stays, private airport transfers, and top-rated day tours into one booking",
        endpoint: "/api/buildpackage",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/build-package",
        viewAllLabel: "Open Package Builder →",
      },
      {
        id: "buildpackage-dubai",
        title: "Custom Dubai Itineraries",
        subtitle: "Curated Dubai combinations featuring 4★/5★ hotels, Burj Khalifa tickets, and desert safari",
        endpoint: "/api/buildpackage",
        params: { city: "Dubai", brand: "all" },
        layout: "grid",
        cardVariant: "package",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/build-package?destination=Dubai",
        viewAllLabel: "Build Dubai Package →",
      },
    ],
  },
  CRUISE: {
    module: "CRUISE",
    title: "Luxury Ocean & Island Cruises",
    subtitle: "All-inclusive luxury liners, Kerala backwater houseboats, and scenic Arabian Gulf & Southeast Asia sailings",
    searchActionUrl: "/cruises",
    searchFields: [
      {
        name: "destination",
        label: "Destination / Region",
        type: "autocomplete",
        placeholder: "Select destination (e.g. Dubai, Singapore, Kerala)...",
        defaultValue: "All",
        quickPills: ["All", "Dubai", "Singapore", "Kerala", "Halong Bay", "Goa"],
      },
      {
        name: "departurePort",
        label: "Departure Port",
        type: "select",
        defaultValue: "All",
        options: [
          { label: "All Departure Ports", value: "All" },
          { label: "Dubai Marina / Port Rashid", value: "Dubai" },
          { label: "Marina Bay Singapore", value: "Singapore" },
          { label: "Alleppey / Kochi Kerala", value: "Kerala" },
        ],
      },
      {
        name: "duration",
        label: "Sailing Duration",
        type: "select",
        defaultValue: "All",
        options: [
          { label: "All Durations", value: "All" },
          { label: "Weekend Getaways (1–3 Nights)", value: "short" },
          { label: "Grand Voyages (4+ Nights)", value: "long" },
        ],
      },
    ],
    trustPillars: [
      {
        icon: "⚓",
        title: "All-Inclusive Sailings",
        description: "Full-board dining, daily housekeeping, live Broadway-style entertainment, and oceanfront staterooms.",
      },
      {
        icon: "🥗",
        title: "Jain & Indian Veg Dining",
        description: "Dedicated pure vegetarian dining halls and certified Jain Maharaj kitchens on select departures.",
      },
      {
        icon: "🛏️",
        title: "Premium Cabin Staterooms",
        description: "Luxury interior, ocean-view, and private balcony suites with 24/7 dedicated room service.",
      },
      {
        icon: "🛡️",
        title: "Best Cruise Fare Guarantee",
        description: "Authorized direct cruise line partner booking with instant digital confirmation and port assistance.",
      },
    ],
    sections: [
      {
        id: "cruise-all",
        title: "Popular Cruise Sailings",
        subtitle: "Top-rated international luxury ocean liners, backwater houseboats, and scenic bay cruises",
        endpoint: "/api/cruises",
        params: { brand: "all" },
        layout: "grid",
        cardVariant: "cruise",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises",
        viewAllLabel: "All Cruise Sailings →",
      },
      {
        id: "cruise-dubai",
        title: "Dubai & Arabian Gulf Cruises",
        subtitle: "Dhow dinner cruises, luxury yachts, and Costa & MSC Arabian Gulf sailings from Dubai",
        endpoint: "/api/cruises",
        params: { city: "Dubai", brand: "all" },
        layout: "grid",
        cardVariant: "cruise",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises?destination=Dubai",
        viewAllLabel: "All Dubai Cruises →",
      },
      {
        id: "cruise-singapore",
        title: "Singapore & Southeast Asia Cruises",
        subtitle: "Royal Caribbean Spectrum of the Seas & Resorts World Cruises across Malaysia & Thailand",
        endpoint: "/api/cruises",
        params: { city: "Singapore", brand: "all" },
        layout: "grid",
        cardVariant: "cruise",
        maxItems: 8,
        hideWhenEmpty: true,
        viewAllHref: "/cruises?destination=Singapore",
        viewAllLabel: "All Southeast Asia Cruises →",
      },
    ],
  },
};
