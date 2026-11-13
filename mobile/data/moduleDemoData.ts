export interface DemoModuleItem {
  id: string;
  moduleCode: string;
  brandKey: "wanderly" | "travelpro" | "mytravel" | "all";
  title: string;
  subtitle: string;
  location: string;
  image: string;
  badge?: string;
  rating: number;
  reviewsCount?: number;
  starRating?: string;
  category?: string;
  price: string;
  unit: string;
  features: string[];
  departureCity?: string;
  destinationCity?: string;
  link?: string;
}

export interface TravelHeroVideo {
  id: string;
  topic: string;
  label: string;
  icon: string;
  title: string;
  accent: string;
  subtitle: string;
  videoUrl: string;
  backupUrl: string;
  posterUrl: string;
  location: string;
  tags: string[];
}

export const TRAVEL_HERO_VIDEOS: TravelHeroVideo[] = [
  {
    id: "gujju-world-montage",
    topic: "Multi-Destination World Travel Montage",
    label: "🌍 World Travel Montage",
    icon: "globe",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupUrl: "/videos/dubai-skyline.mp4",
    posterUrl: "/banners/hotel-search.webp",
    location: "Global Holiday Destinations & Escapes",
    tags: ["World Travel", "Multi Destination", "Holidays"],
  },
  {
    id: "sea-coral-islands",
    topic: "Tropical Sea & Coral Islands",
    label: "🏝️ Sea & Islands",
    icon: "water",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/sea-island.mp4",
    backupUrl: "/videos/desert-safari.mp4",
    posterUrl: "/banners/hotel-search.webp",
    location: "Tropical Islands & Coral Lagoon",
    tags: ["Sea & Islands", "Tropical Paradise", "Crystal Waters"],
  },
  {
    id: "dubai-skyline",
    topic: "Dubai Skyline & World City Hubs",
    label: "🏙️ Dubai Skyline",
    icon: "building",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/dubai-skyline.mp4",
    backupUrl: "/videos/world-landmarks.mp4",
    posterUrl: "/banners/flight-search.webp",
    location: "Dubai Downtown & International Metros",
    tags: ["Dubai Skyline", "World Cities", "Luxury Escapes"],
  },
  {
    id: "desert-safari",
    topic: "Arabian Desert Dunes & Sunset Safaris",
    label: "🐪 Desert Dunes",
    icon: "sun",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/desert-safari.mp4",
    backupUrl: "/videos/cappadocia-balloons.mp4",
    posterUrl: "/banners/activities-search.webp",
    location: "Dubai Desert Safari & Dunes",
    tags: ["Desert Safari", "Sunset Dunes", "Adventure Tours"],
  },
  {
    id: "cappadocia-balloons",
    topic: "Cappadocia Hot Air Balloons Over Canyons",
    label: "🎈 Cappadocia Balloons",
    icon: "sun",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/cappadocia-balloons.mp4",
    backupUrl: "/videos/sea-island.mp4",
    posterUrl: "/banners/packages-search.webp",
    location: "Cappadocia Valleys, Turkey",
    tags: ["Hot Air Balloons", "World Landmarks", "Panoramic Sky"],
  },
  {
    id: "golden-gate",
    topic: "Golden Gate Bridge at Sunset",
    label: "🌉 World Landmarks",
    icon: "landmark",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/world-landmarks.mp4",
    backupUrl: "/videos/dubai-skyline.mp4",
    posterUrl: "/banners/visa-search.webp",
    location: "San Francisco & World Coastline",
    tags: ["Golden Gate", "Iconic Landmarks", "Sunset Ocean"],
  },
];
