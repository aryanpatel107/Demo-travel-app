import { Destination } from "@/types/destination";

export interface EnrichedDestination extends Destination {
  isDemo?: boolean;
  city?: string;
  hotelCount?: number;
  tourCount?: number;
  packageCount?: number;
  bestTimeToVisit?: string;
  currencySymbol?: string;
}

export const destinations: EnrichedDestination[] = [
  // ==========================================
  // GUJJUTOURS (wanderly) - INR, Family, Jain Care
  // ==========================================
  {
    id: "dubai-uae",
    name: "Dubai",
    city: "Dubai",
    country: "United Arab Emirates",
    description: "Iconic skyscrapers, luxury desert safaris, gold souks & family theme parks.",
    longDescription:
      "Dubai blends ultra-modern architecture with Arabian hospitality. From the world's tallest tower, Burj Khalifa, to the dunes of the Arabian Desert, Dubai offers unforgettable memories for families. GujjuTours provides guaranteed pure vegetarian and Jain meal care across all Dubai excursions, private airport transfers, and desert camps.",
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    price: 34999,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.9,
    tags: ["luxury", "family", "desert", "shopping"],
    duration: "5-6 days",
    brand: "wanderly",
    bestTimeToVisit: "November to March",
    isDemo: true,
  },
  {
    id: "maldives-islands",
    name: "Maldives",
    city: "Maldives",
    country: "Maldives",
    description: "Pristine turquoise lagoons, overwater villas, private island resorts & coral reefs.",
    longDescription:
      "An idyllic tropical archipelago where each resort occupies its own private island. Wake up to direct ocean access from your water bungalow, snorkel alongside gentle manta rays and sea turtles, and indulge in world-class spa pampering with customized vegetarian dining.",
    imageUrl: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    price: 68500,
    currency: "INR",
    currencySymbol: "₹",
    rating: 5.0,
    tags: ["beach", "honeymoon", "luxury", "island"],
    duration: "4-5 days",
    brand: "wanderly",
    bestTimeToVisit: "December to April",
    isDemo: true,
  },
  {
    id: "kashmir-paradise",
    name: "Kashmir",
    city: "Kashmir",
    country: "India",
    description: "Dal Lake Shikara rides, Gulmarg snow slopes & Mughal floral gardens.",
    longDescription:
      "Known as Paradise on Earth, Kashmir enchants with misty mountain peaks, heritage houseboats on Dal Lake, and alpine meadows in Pahalgam. Savor traditional Kahwa tea, witness saffron fields, and take the Gulmarg Gondola—one of the highest cable cars in the world.",
    imageUrl: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
    price: 22999,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.8,
    tags: ["nature", "mountains", "snow", "family"],
    duration: "6-7 days",
    brand: "wanderly",
    bestTimeToVisit: "March to August & Dec-Feb for Snow",
    isDemo: true,
  },
  {
    id: "goa-beaches",
    name: "Goa",
    city: "Goa",
    country: "India",
    description: "Golden sand coastlines, Portuguese heritage villas, spice plantations & river cruises.",
    longDescription:
      "India's favorite coastal playground offers both lively North Goa beaches and peaceful South Goa luxury resorts. Enjoy private sunset yacht cruises on the Mandovi River, explore UNESCO-listed churches in Old Goa, and relax at beachside vegetarian shacks.",
    imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    price: 16500,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.7,
    tags: ["beach", "heritage", "relax", "family"],
    duration: "4-5 days",
    brand: "wanderly",
    bestTimeToVisit: "October to March",
    isDemo: true,
  },
  {
    id: "kerala-backwaters",
    name: "Kerala",
    city: "Kerala",
    country: "India",
    description: "Munnar misty tea plantations, Alleppey backwater houseboats & Ayurvedic wellness.",
    longDescription:
      "God's Own Country presents a tranquil tapestry of emerald tea gardens in Munnar, wildlife boat safaris in Thekkady, and peaceful overnight cruises on traditional Kettuvallam houseboats through the palm-fringed backwaters of Alleppey.",
    imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    price: 18500,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.9,
    tags: ["nature", "backwaters", "tea gardens", "ayurveda"],
    duration: "5-6 days",
    brand: "wanderly",
    bestTimeToVisit: "September to March",
    isDemo: true,
  },
  {
    id: "singapore-city",
    name: "Singapore",
    city: "Singapore",
    country: "Singapore",
    description: "Marina Bay Sands, futuristic Gardens by the Bay, Sentosa Island & Night Safari.",
    longDescription:
      "A sparkling global city where futuristic architecture meets lush botanical nature. Walk through the glowing Supertree Grove, experience exhilarating rides at Universal Studios Singapore, and savor diverse Asian cuisine in a world-class, family-friendly destination.",
    imageUrl: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    price: 49999,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.8,
    tags: ["city", "family", "theme parks", "modern"],
    duration: "5-6 days",
    brand: "wanderly",
    bestTimeToVisit: "Year-Round",
    isDemo: true,
  },
  {
    id: "rajasthan-heritage",
    name: "Rajasthan",
    city: "Jaipur",
    country: "India",
    description: "Royal palaces, majestic hill forts, Thar Desert camel caravans & heritage havelis.",
    longDescription:
      "Immerse yourself in royal India across the Pink City of Jaipur and the Lake City of Udaipur. Marvel at the Amer Fort, cruise Lake Pichola at sunset, and enjoy royal Rajasthani hospitality with pure vegetarian Dal Baati Churma feasts.",
    imageUrl: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
    price: 24500,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.8,
    tags: ["culture", "palaces", "heritage", "royalty"],
    duration: "6-8 days",
    brand: "wanderly",
    bestTimeToVisit: "October to March",
    isDemo: true,
  },
  {
    id: "bali-indonesia-gujju",
    name: "Bali",
    city: "Bali",
    country: "Indonesia",
    description: "Ubud jungle swings, cliffside Uluwatu temples, volcano sunrise treks & private pool villas.",
    longDescription:
      "The Island of the Gods welcomes travelers with emerald Tegallalang rice terraces, sacred water temples, and vibrant art villages. GujjuTours curates family villas with private pools, trusted English & Hindi speaking guides, and customized Indian meals.",
    imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    price: 42000,
    currency: "INR",
    currencySymbol: "₹",
    rating: 4.9,
    tags: ["beach", "nature", "villas", "culture"],
    duration: "6-7 days",
    brand: "wanderly",
    bestTimeToVisit: "April to October",
    isDemo: true,
  },

  // ==========================================
  // TRIPGOASIA (travelpro) - USD, Asian Portfolio
  // ==========================================
  {
    id: "bali-indonesia",
    name: "Bali & Nusa Penida",
    city: "Bali",
    country: "Indonesia",
    description: "Cliffside temples, private infinity villas, surf breaks & manta ray snorkeling.",
    longDescription:
      "Bali combines spiritual tranquility with island adventure. Explore the mist-shrouded waterfalls of Munduk, dive with giant mantas off Nusa Penida, and stay at eco-luxury bamboo villas designed for mindful travelers.",
    imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    price: 499,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.9,
    tags: ["villas", "beach", "surf", "culture"],
    duration: "6-7 days",
    brand: "travelpro",
    bestTimeToVisit: "May to September",
    isDemo: true,
  },
  {
    id: "bangkok-phuket",
    name: "Bangkok & Phuket",
    city: "Bangkok",
    country: "Thailand",
    description: "Grand Palace shrines, rooftop cocktail bars, floating markets & Phi Phi Island catamarans.",
    longDescription:
      "Experience the pulse of Thailand from the vibrant street life and Michelin-rated food stalls of Bangkok to the turquoise waters and limestone karsts of Phang Nga Bay and Phi Phi Islands.",
    imageUrl: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    price: 650,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.8,
    tags: ["city", "islands", "food", "nightlife"],
    duration: "7-8 days",
    brand: "travelpro",
    bestTimeToVisit: "November to April",
    isDemo: true,
  },
  {
    id: "tokyo-kyoto",
    name: "Tokyo & Kyoto",
    city: "Tokyo",
    country: "Japan",
    description: "Shinkansen bullet trains, futuristic Shibuya crossing, Zen rock gardens & historic shrines.",
    longDescription:
      "A seamless journey through Japan's contrasting eras: futuristic skyscrapers, teamLab digital art, and neon-lit ramen alleys in Tokyo, transitioned by bullet train to the serene bamboo groves and geisha districts of Kyoto.",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    price: 1299,
    currency: "USD",
    currencySymbol: "$",
    rating: 5.0,
    tags: ["culture", "modern", "rail", "gastronomy"],
    duration: "8-9 days",
    brand: "travelpro",
    bestTimeToVisit: "March to May & Sept to Nov",
    isDemo: true,
  },
  {
    id: "singapore-travelpro",
    name: "Singapore City",
    city: "Singapore",
    country: "Singapore",
    description: "Gardens by the Bay Supertrees, Marina Bay Sands SkyPark & Sentosa beach clubs.",
    longDescription:
      "Asia's premier garden metropolis offers cutting-edge design, Michelin-starred culinary journeys, and world-class retail luxury. Enjoy private river cruises, heritage Peranakan tours, and rooftop cocktail lounges.",
    imageUrl: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    price: 780,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.8,
    tags: ["luxury", "modern", "shopping", "architecture"],
    duration: "5-6 days",
    brand: "travelpro",
    bestTimeToVisit: "Year-Round",
    isDemo: true,
  },
  {
    id: "danang-hoian",
    name: "Da Nang & Hoi An",
    city: "Da Nang",
    country: "Vietnam",
    description: "Golden Giant Hands Bridge, UNESCO lantern ancient town & Marble Mountain caves.",
    longDescription:
      "Central Vietnam's crown jewels: ride the world-famous Ba Na Hills cable car to the iconic Golden Bridge held by colossal stone hands, followed by romantic lantern-lit canal walks and tailor shopping in historic Hoi An.",
    imageUrl: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    price: 520,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.9,
    tags: ["heritage", "coastal", "culture", "photography"],
    duration: "6-7 days",
    brand: "travelpro",
    bestTimeToVisit: "February to August",
    isDemo: true,
  },
  {
    id: "srilanka-scenic",
    name: "Sri Lanka Highlights",
    city: "Colombo",
    country: "Sri Lanka",
    description: "Sigiriya Lion Rock fortress, Ella scenic blue train ride & Mirissa whale watching.",
    longDescription:
      "Ascend the ancient citadel of Sigiriya rising dramatically above the jungle canopy, board the iconic blue train through emerald Ceylon tea plantations in Ella, and unwind on untouched southern beaches.",
    imageUrl: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1200&q=80",
    price: 680,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.9,
    tags: ["wildlife", "train", "tea country", "heritage"],
    duration: "7-8 days",
    brand: "travelpro",
    bestTimeToVisit: "December to April",
    isDemo: true,
  },
  {
    id: "maldives-travelpro",
    name: "Maldives Private Atolls",
    city: "Maldives",
    country: "Maldives",
    description: "Boutique coral atolls, sunset dolphin cruises, overwater hammocks & private dining.",
    longDescription:
      "Curated boutique island hideaways catering to discerning couples and solo travelers looking for intimate coral reef encounters, private sunset catamarans, and bespoke overwater bungalow retreats.",
    imageUrl: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    price: 1150,
    currency: "USD",
    currencySymbol: "$",
    rating: 5.0,
    tags: ["luxury", "honeymoon", "diving", "lagoon"],
    duration: "4-5 days",
    brand: "travelpro",
    bestTimeToVisit: "December to April",
    isDemo: true,
  },
  {
    id: "dubai-travelpro",
    name: "Dubai & Abu Dhabi",
    city: "Dubai",
    country: "United Arab Emirates",
    description: "Burj Khalifa VIP lounge, Louvre Abu Dhabi, Palm Jumeirah beach clubs & red dune safaris.",
    longDescription:
      "The Gulf's pinnacle of contemporary architecture and luxury lifestyle. Experience private helicopter flights over The Palm, curated culinary tastings at Michelin-star restaurants, and private desert glamping under starry skies.",
    imageUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    price: 720,
    currency: "USD",
    currencySymbol: "$",
    rating: 4.9,
    tags: ["modern", "luxury", "desert", "museums"],
    duration: "5-6 days",
    brand: "travelpro",
    bestTimeToVisit: "November to March",
    isDemo: true,
  },
];

export function getDestinationsByBrand(brandKey?: string): EnrichedDestination[] {
  if (!brandKey) return destinations;
  const normalized = brandKey.toLowerCase().trim();
  const filtered = destinations.filter((d) => d.brand === normalized || !d.brand);
  return filtered.length > 0 ? filtered : destinations;
}

export function getDestinationById(id: string): EnrichedDestination | undefined {
  const norm = id.toLowerCase().trim();
  return (
    destinations.find((d) => d.id.toLowerCase() === norm) ||
    destinations.find((d) => d.name.toLowerCase() === norm) ||
    destinations.find((d) => d.city?.toLowerCase() === norm)
  );
}
