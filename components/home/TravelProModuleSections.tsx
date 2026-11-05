"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DemoModuleItem } from "@/data/moduleDemoData";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";

interface TravelProModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  onSelectCityFilter?: (city: string) => void;
  onBookNow?: (item: DemoModuleItem) => void;
}

export interface AuthenticCityDestination {
  id: string;
  name: string;
  country: string;
  weather: string;
  tagline: string;
  image: string;
  activitiesCount: number;
}

export interface AuthenticTourItem {
  id: string;
  title: string;
  city: string;
  category: string;
  tag: string;
  image: string;
  originalPrice: number;
  price: number;
  discountPercent: number;
  features: string[];
  route: string;
}

export interface AuthenticVehicle {
  id: string;
  title: string;
  category: string;
  price: string;
  unit: string;
  image: string;
  seats: string;
  transmission: string;
  engine: string;
  luggage: string;
  location: string;
  badge: string;
  rating: number;
  reviews: number;
  features: string[];
}

export interface AuthenticHotel {
  id: string;
  title: string;
  location: string;
  city: string;
  price: string;
  unit: string;
  image: string;
  rating: number;
  reviews: number;
  badge: string;
  starRating: string;
  features: string[];
}

export interface AuthenticHoliday {
  id: string;
  title: string;
  duration: string;
  location: string;
  price: string;
  image: string;
  badge: string;
  highlights: string[];
}

// 1) Authentic 12 Best Cities to Visit with live CloudFront images and exact weather temperatures
export const BEST_CITIES_TO_VISIT: AuthenticCityDestination[] = [
  {
    id: "langkawi",
    name: "Langkawi",
    country: "Malaysia",
    weather: "24.7 32.2°",
    tagline: "UNESCO Geopark & Duty-Free Paradise",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/5b97400d-0e7a-4884-840d-a8d4ed9cf970_langkawiiiiii_R.webp",
    activitiesCount: 28,
  },
  {
    id: "kuala-lumpur",
    name: "Kuala Lumpur",
    country: "Malaysia",
    weather: "24.3 30.1°",
    tagline: "Twin Towers & Cultural Heart",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/69aa0fd4-98c4-4f6d-a5db-6c1fcbd4c6c2_kuala_R.webp",
    activitiesCount: 45,
  },
  {
    id: "genting-highlands",
    name: "Genting Highlands",
    country: "Malaysia",
    weather: "12.2 20.1°",
    tagline: "City of Entertainment & Snow World",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/46f97b88-f701-4a6e-99f3-01a12c165912_gentingggg_R.webp",
    activitiesCount: 19,
  },
  {
    id: "bangkok",
    name: "Bangkok",
    country: "Thailand",
    weather: "26.8 34.2°",
    tagline: "River Cruises & Street Food Feasts",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/6c8b7efe-8337-45bb-ba16-5fef0cdd0a65_bangggkokkkkk_R.webp",
    activitiesCount: 52,
  },
  {
    id: "phuket",
    name: "Phuket",
    country: "Thailand",
    weather: "26.3 30.7°",
    tagline: "Phi Phi Islands & Luxury Beach Resorts",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/7965d2a2-d1a6-45f5-a56b-03d5cb9c76eb_phuket_R.webp",
    activitiesCount: 38,
  },
  {
    id: "chiang-mai",
    name: "Chiang Mai",
    country: "Thailand",
    weather: "23.2 33.5°",
    tagline: "Ancient Temples & Mountain Sanctuaries",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/32c38725-00c7-493e-bf94-fe548d5b1c6f_chianng_mai_R.webp",
    activitiesCount: 24,
  },
  {
    id: "jakarta",
    name: "Jakarta",
    country: "Indonesia",
    weather: "25.0 33.9°",
    tagline: "Tropical Villas & Sacred Temples",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/a8dbec68-e587-46f7-97b9-0778f9100498_jakarta_R.webp",
    activitiesCount: 64,
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    weather: "25.1 33.2°",
    tagline: "Marina Bay Sands & Night Safari",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/8bd764f3-e808-4362-9aaf-032d5431bb1f_singaporeee_R.webp",
    activitiesCount: 36,
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    weather: "24.7 35.9°",
    tagline: "Burj Khalifa & Desert Safari",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/c851b25e-5887-42e2-a1b5-d8f572a67450_Dubai_R.webp",
    activitiesCount: 48,
  },
  {
    id: "abu-dhabi",
    name: "Abu Dhabi",
    country: "United Arab Emirates",
    weather: "25.9 34.5°",
    tagline: "Sheikh Zayed Grand Mosque & Louvre",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/4443c23e-7f2b-4207-87bf-018ca0a2e31d_Abu-Dhabi_R.webp",
    activitiesCount: 32,
  },
  {
    id: "sydney",
    name: "Sydney",
    country: "Australia",
    weather: "18.0 23.2°",
    tagline: "Opera House & Bondi Beach Waves",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/60f61ce0-455e-40f6-ab6b-7f47c9a0dfd3_sydneyyyyyy_R.webp",
    activitiesCount: 29,
  },
  {
    id: "melbourne",
    name: "Melbourne",
    country: "Australia",
    weather: "14.1 19.0°",
    tagline: "Yarra River & Great Ocean Road",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/ea44d658-d868-4a85-8d6a-23bfc516d8f6_melbourbne_R.webp",
    activitiesCount: 31,
  },
];

// Country Filter Buttons matching live site
const ASIAN_COUNTRY_FILTERS = [
  { id: "all", name: "All" },
  { id: "malaysia", name: "Malaysia" },
  { id: "thailand", name: "Thailand" },
  { id: "indonesia", name: "Indonesia" },
  { id: "singapore", name: "Singapore" },
  { id: "uae", name: "United Arab Emirates" },
  { id: "australia", name: "Australia" },
];

// 2) 13 Authentic Langkawi Activities from live TripGoAsia site (section_S2.html)
const LANGKAWI_ACTIVITIES: AuthenticTourItem[] = [
  {
    id: "act-langkawi-mangrove-kilim",
    title: "Mangrove Tour Langkawi - Explore Kilim Geoforest Park by Boat",
    city: "Langkawi",
    category: "Boat Tours",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/11447/04e5ede9-8b33-4f52-9d17-8281f3ca3835_MANGROVE_R.webp",
    originalPrice: 34.51,
    price: 18.92,
    discountPercent: 45,
    features: ["Kilim Geoforest Boat Cruise", "Eagle Feeding Watching", "Bat Cave Exploration", "Floating Fish Farm"],
    route: "/tours/act-langkawi-mangrove-kilim",
  },
  {
    id: "act-langkawi-island-half-day",
    title: "Langkawi Island Half Day Tour",
    city: "Langkawi",
    category: "Day Trips",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/11463/bd5b3df1-90a8-4453-b6a6-508fa501bde3_fdkl5_R.webp",
    originalPrice: 51.13,
    price: 38.34,
    discountPercent: 25,
    features: ["Eagle Square Photo Stop", "Kuah Town Duty-Free", "Atma Alam Batik Village", "Air-conditioned Van"],
    route: "/tours/act-langkawi-island-half-day",
  },
  {
    id: "act-langkawi-night-discovery",
    title: "Langkawi Island Night Discovery Tour",
    city: "Langkawi",
    category: "Night Tours",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/19695/08527341-3787-40c0-a020-3246ea6d3b24_04_R.webp",
    originalPrice: 51.13,
    price: 38.34,
    discountPercent: 25,
    features: ["Local Night Market Food Walk", "Cenang Beach Fire Show", "Eagle Square Illuminated", "Hotel Transfers"],
    route: "/tours/act-langkawi-night-discovery",
  },
  {
    id: "act-langkawi-island-full-day",
    title: "Langkawi Island Full Day Tour",
    city: "Langkawi",
    category: "Full Day",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/11461/0524e409-d99b-4301-9a03-e632d9fe32ee_fdlangkawitour01_R.webp",
    originalPrice: 63.91,
    price: 56.24,
    discountPercent: 12,
    features: ["SkyCab Cable Car Entry", "Oriental Village Stroll", "Black Sand Beach", "Licensed Tour Guide"],
    route: "/tours/act-langkawi-island-full-day",
  },
  {
    id: "act-langkawi-kilim-jetski",
    title: "Langkawi Kilim Mangrove Jet Ski Tour with Snorkeling",
    city: "Langkawi",
    category: "Water Sports",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/24744/1d995e57-4b49-48a8-b45c-00b31fd0d268_MANGROVE-2_R.webp",
    originalPrice: 229.81,
    price: 178.69,
    discountPercent: 22,
    features: ["Seadoo GTI Jet Ski", "Snorkeling Equipment Included", "Limestone Fjords Ride", "Life Jacket & Safety Brief"],
    route: "/tours/act-langkawi-kilim-jetski",
  },
  {
    id: "act-langkawi-jetcar-sunset",
    title: "Langkawi Island Private Jet Car Sunset Tour",
    city: "Langkawi",
    category: "VIP Jet Car",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/24743/938be87a-db54-4d6e-b65a-67d17f1ead73_0_1MB_R.webp",
    originalPrice: 191.72,
    price: 130.37,
    discountPercent: 32,
    features: ["Corvette-Style Marine Jet Car", "Golden Hour Sunset View", "Professional Safety Marshal", "Action Drone Photos"],
    route: "/tours/act-langkawi-jetcar-sunset",
  },
  {
    id: "act-langkawi-tuba-jetcar",
    title: "Langkawi Tuba Mangrove Jet Car Private Tour",
    city: "Langkawi",
    category: "VIP Jet Car",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/24742/930c2767-4220-421e-906e-73dacd99f01e_01_R.webp",
    originalPrice: 230.07,
    price: 218.56,
    discountPercent: 5,
    features: ["Pulau Tuba Secret Bay", "High-Speed Sea Cruising", "Exclusive 2-Person Jet Car", "All Fuel & Gear Included"],
    route: "/tours/act-langkawi-tuba-jetcar",
  },
  {
    id: "act-langkawi-jetcar-island-hopping",
    title: "Langkawi Jetcar Island Hopping Private Tour",
    city: "Langkawi",
    category: "VIP Jet Car",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/24740/9ec428f3-94d4-4fbc-9f18-41877458ea25_langkawi_jetcar_tripgoasia_R.webp",
    originalPrice: 293.97,
    price: 217.29,
    discountPercent: 26,
    features: ["Dayang Bunting Island Pass", "Beras Basah Beach Landing", "Pure Adrenaline On Water", "VIP Instructor Support"],
    route: "/tours/act-langkawi-jetcar-island-hopping",
  },
  {
    id: "act-langkawi-island-hopping-speed",
    title: "Langkawi Island Hopping Tour By Speedboat",
    city: "Langkawi",
    category: "Boat Tours",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/11446/127bb8e7-f508-4ffe-b22c-531c31777c3b_02_R.webp",
    originalPrice: 34.51,
    price: 13.04,
    discountPercent: 62,
    features: ["Lake of Pregnant Maiden", "Eagle Watching Sanctuary", "Beras Basah White Sand Beach", "Hotel Return Transfer"],
    route: "/tours/act-langkawi-island-hopping-speed",
  },
  {
    id: "act-langkawi-cenang-watersports",
    title: "Langkawi Pantai Cenang Beach Water Sports",
    city: "Langkawi",
    category: "Water Sports",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/11/1f894208-6453-45c7-b18a-e358bda4db41_01_R.webp",
    originalPrice: 51.13,
    price: 35.79,
    discountPercent: 30,
    features: ["Parasailing Over Andaman Sea", "Banana Boat Ride", "Donut Boat Thrill", "Life Guard Supervised"],
    route: "/tours/act-langkawi-cenang-watersports",
  },
  {
    id: "act-langkawi-kayaking-kilim",
    title: "Langkawi Kilim Geoforest Mangrove Kayaking Tour",
    city: "Langkawi",
    category: "Eco Adventure",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/5/a0379f82-35ea-48eb-9f2c-9d5a673a500d_lgkkaykayking01_R.webp",
    originalPrice: 74.13,
    price: 56.24,
    discountPercent: 24,
    features: ["Quiet Mangrove Channel Paddling", "Wild Macaque & Otters Sightings", "Set Lunch at Floating Restaurant", "Double / Single Kayak"],
    route: "/tours/act-langkawi-kayaking-kilim",
  },
  {
    id: "act-langkawi-sunset-dinner-cruise",
    title: "Langkawi Sunset Dinner Cruise",
    city: "Langkawi",
    category: "Luxury Cruises",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/7/8a5c04ab-4a6a-4c83-989e-92a48f7fd2ee_langkawisunse02_R.webp",
    originalPrice: 58.79,
    price: 46.01,
    discountPercent: 22,
    features: ["Saltwater Jacuzzi Net Floating", "Free-Flow Drinks & BBQ Buffet", "Spectacular Andaman Sunset", "Live Acoustic Music"],
    route: "/tours/act-langkawi-sunset-dinner-cruise",
  },
  {
    id: "act-langkawi-atv-adventure",
    title: "ATV Adventure Ride Langkawi",
    city: "Langkawi",
    category: "Adventure",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TourMedia/10/51162073-89f0-474c-bb4c-423ad316fc39_01_R.webp",
    originalPrice: 76.69,
    price: 63.91,
    discountPercent: 17,
    features: ["Rainforest Jungle Trails", "Paddy Field Scenery", "Waterfall Swimming Stop", "Automatic 200cc ATV"],
    route: "/tours/act-langkawi-atv-adventure",
  },
];

// 3) Authentic Kuala Lumpur Activities from live site (section_S3.html)
const KL_ACTIVITIES: AuthenticTourItem[] = [
  {
    id: "act-kl-bird-park",
    title: "KL Bird Park Admission Ticket With One Way Transfer",
    city: "Kuala Lumpur",
    category: "Day Trip",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/52017/9591dd27-ec96-4d33-8c56-8faa72b590ab.webp",
    originalPrice: 22.50,
    price: 14.57,
    discountPercent: 35,
    features: ["World's Largest Free-Flight Walk-in Aviary", "3,000+ Birds Across 200 Species", "One-Way Hotel Pick Up Included", "Daily Bird Shows"],
    route: "/tours/act-kl-bird-park",
  },
  {
    id: "act-kl-sunway-lagoon",
    title: "Sunway Lagoon Theme Park",
    city: "Kuala Lumpur",
    category: "Theme Park",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/261/593990b4-1f29-4652-96ca-68550d17bb9d.webp",
    originalPrice: 28.00,
    price: 19.17,
    discountPercent: 32,
    features: ["6 Parks in One Destination", "Water Park & Vuvuzela", "Nickelodeon Lost Lagoon", "Wildlife Sanctuary Encounter"],
    route: "/tours/act-kl-sunway-lagoon",
  },
  {
    id: "act-kl-aquaria-klcc",
    title: "Aquaria KLCC Tickets",
    city: "Kuala Lumpur",
    category: "Aquarium",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/33514/dfa88a1c-53cb-41ec-a33c-47adf9a6f637.webp",
    originalPrice: 24.00,
    price: 16.62,
    discountPercent: 30,
    features: ["90m Underwater Glass Tunnel", "5,000 Land & Aquatic Animals", "Tiger Sharks & Giant Stingrays", "Under Twin Towers KLCC"],
    route: "/tours/act-kl-aquaria-klcc",
  },
  {
    id: "act-kl-tower",
    title: "KL Tower (Menara Kuala Lumpur) Observation Deck",
    city: "Kuala Lumpur",
    category: "Landmark",
    tag: "Popular",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/37934/5c0f8806-b7f1-4b75-9f36-347c5d69d372.webp",
    originalPrice: 26.00,
    price: 18.50,
    discountPercent: 29,
    features: ["360° Panoramic Kuala Lumpur City View", "Observation Deck & Sky Deck Pass", "Fast-Track Lift Access", "Open-Air Sky Box"],
    route: "/tours/act-kl-tower",
  },
];

// 4) Authentic Genting Highlands Activities from live site (section_S4.html)
const GENTING_ACTIVITIES: AuthenticTourItem[] = [
  {
    id: "act-genting-snow-world",
    title: "Snow World Theme Park Ticket in Genting Highlands",
    city: "Genting Highlands",
    category: "Theme Park",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/90640/c61be525-a170-43ec-a4c0-d4b8f9c6af93.webp",
    originalPrice: 25.00,
    price: 18.41,
    discountPercent: 26,
    features: ["Sub-Zero Winter Village (-6°C)", "Snow Toboggan Slide", "Warm Jacket & Boots Included", "Igloo & Bavarian Castles"],
    route: "/tours/act-genting-snow-world",
  },
  {
    id: "act-genting-skytropolis",
    title: "Genting Skytropolis Indoor Theme Park",
    city: "Genting Highlands",
    category: "Indoor Fun",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/34029/cb62d285-469d-4adf-8b27-61d27de11048.webp",
    originalPrice: 8.00,
    price: 3.71,
    discountPercent: 54,
    features: ["Over 20 Exciting Rides", "Family, Adventure & Thrill Rides", "First World Plaza Level 1", "Instant QR Confirmation"],
    route: "/tours/act-genting-skytropolis",
  },
  {
    id: "act-genting-skyworlds",
    title: "Genting SkyWorlds Outdoor Theme Park",
    city: "Genting Highlands",
    category: "Theme Park",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/34091/1e4de524-6f6b-4001-9be7-5298fb929ea7.webp",
    originalPrice: 48.00,
    price: 34.51,
    discountPercent: 28,
    features: ["9 Movie-Themed Worlds", "26 World-Class Rides & Attractions", "Photo+ Digital Passes Included", "Virtual Queue Support"],
    route: "/tours/act-genting-skyworlds",
  },
  {
    id: "act-genting-awana-skyway",
    title: "Awana SkyWay Cable Car Experience",
    city: "Genting Highlands",
    category: "Cable Car",
    tag: "Popular",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/33557/57c65b0e-766a-4cfe-8ba4-ef4d565ba029.webp",
    originalPrice: 12.00,
    price: 8.20,
    discountPercent: 32,
    features: ["10-Minute Gondola Through Clouds", "Free Chin Swee Caves Temple Stop", "Glass-Floor Cabin Option", "Phone Charging Ports Inside"],
    route: "/tours/act-genting-awana-skyway",
  },
];

// 5) Authentic Bangkok Activities from live site (section_S5.html)
const BANGKOK_ACTIVITIES: AuthenticTourItem[] = [
  {
    id: "act-bangkok-jurassic-world",
    title: "Jurassic World: The Experience Bangkok",
    city: "Bangkok",
    category: "Exhibition",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/68157/cf1b46bc-d43d-408f-b380-8472ce60a98a.webp",
    originalPrice: 38.00,
    price: 28.16,
    discountPercent: 26,
    features: ["Life-Sized Animatronic Dinosaurs", "Creation Lab & Raptor Training", "Iconic Jurassic Gates Entry", "Located at CentralWorld"],
    route: "/tours/act-bangkok-jurassic-world",
  },
  {
    id: "act-bangkok-chao-phraya-cruise",
    title: "Chao Phraya Princess Cruise in Bangkok",
    city: "Bangkok",
    category: "Dinner Cruise",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/20219/69ebdc61-7e14-4b93-8fc7-3cdf19c3fd18.webp",
    originalPrice: 85.00,
    price: 63.42,
    discountPercent: 25,
    features: ["International & Seafood Buffet", "Wat Arun & Grand Palace by Night", "Live Saxophone & Pop Band", "Welcome Cocktail Drink"],
    route: "/tours/act-bangkok-chao-phraya-cruise",
  },
  {
    id: "act-bangkok-luxury-cruise",
    title: "Bangkok: The Newest Luxury 5-Star Bangkok Chao Phraya Cruise",
    city: "Bangkok",
    category: "VIP Cruise",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/90619/d46a4179-6c72-473e-b0c4-87b6376ee1ca.webp",
    originalPrice: 65.00,
    price: 49.13,
    discountPercent: 24,
    features: ["Modern Tri-Deck Cruise Ship", "Rooftop Open-Air Deck", "Gourmet Thai & Western Dishes", "ICONSIAM Pier Departure"],
    route: "/tours/act-bangkok-luxury-cruise",
  },
  {
    id: "act-bangkok-calypso-cabaret",
    title: "Calypso Cabaret Bangkok at Asiatique",
    city: "Bangkok",
    category: "Night Show",
    tag: "Popular",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/36156/f89d91ec-3644-47fe-8aec-1a05b9e4a4ef.webp",
    originalPrice: 35.00,
    price: 24.50,
    discountPercent: 30,
    features: ["Broadway-Style Musical Spectacular", "Iconic Riverfront Theatre Asiatique", "Beverage Included with Ticket", "Family Friendly Entertainment"],
    route: "/tours/act-bangkok-calypso-cabaret",
  },
];

// 6) Authentic Phuket Activities from live site (section_S6.html)
const PHUKET_ACTIVITIES: AuthenticTourItem[] = [
  {
    id: "act-phuket-kerchor-elephants",
    title: "Kerchor Elephant Family Phuket",
    city: "Phuket",
    category: "Eco Sanctuary",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/60830/cf178e37-882e-4e0b-9922-1d4ab32b663d.webp",
    originalPrice: 32.00,
    price: 22.71,
    discountPercent: 29,
    features: ["Ethical Elephant Mud Spa & Bath", "Feed Sugar Cane & Bananas", "Professional Sanctuary Guide", "Hotel Pick Up in Phuket"],
    route: "/tours/act-phuket-kerchor-elephants",
  },
  {
    id: "act-phuket-james-bond-island",
    title: "James Bond Island Day Trip Include Transfer",
    city: "Phuket",
    category: "Speedboat Day Trip",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/50807/047aeaf2-e186-4a22-8592-03cab124c1a7.webp",
    originalPrice: 65.00,
    price: 48.07,
    discountPercent: 26,
    features: ["Khao Phing Kan & Koh Tapu", "Canoeing in Hong Island Caves", "Panyee Floating Muslim Village", "National Park Fees Covered"],
    route: "/tours/act-phuket-james-bond-island",
  },
  {
    id: "act-phuket-rafting-atv-elephants",
    title: "Join Tour White Water Rafting, Jungle Walk, ATV Adventure and Elephant Trekking from Phuket",
    city: "Phuket",
    category: "Full Action",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/57797/d076ea2e-ff20-481b-905f-48e3ea392dec.webp",
    originalPrice: 42.00,
    price: 28.97,
    discountPercent: 31,
    features: ["5km White Water River Rafting", "30-min Jungle ATV Quad Bike", "Flying Fox Zipline Ride", "Thai Buffet Lunch Included"],
    route: "/tours/act-phuket-rafting-atv-elephants",
  },
  {
    id: "act-phuket-jetski-half-day",
    title: "Join Tour Jet Ski Experience Half Day Trip from Phuket",
    city: "Phuket",
    category: "Water Sports",
    tag: "New",
    image: "https://d21bqxhdty55n7.cloudfront.net/tour-images/GBT/57798/55d949ca-cc1a-4b6b-933e-075b77db9bcf.webp",
    originalPrice: 245.00,
    price: 188.69,
    discountPercent: 23,
    features: ["Explore 6 Islands On Your Jet Ski", "Naka Yai & Mangrove Forest", "Snorkel in Crystal Clear Waters", "Safety Marshall & Fuel Included"],
    route: "/tours/act-phuket-jetski-half-day",
  },
];

// 7) Authentic Car Rental Fleet from TripGoAsia (/en/carRental)
const TRIPGO_CAR_FLEET: AuthenticVehicle[] = [
  {
    id: "car-langkawi-alza",
    title: "Perodua Alza New Variant 1.5 (A)",
    category: "MPV",
    price: "$28.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/37/59a7eec4-795d-4d03-b84c-b0be0d09307b_perodua_alza_new_variant_a__R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "1.5L Dual VVT-i",
    luggage: "3 Bags",
    location: "Langkawi Airport & Kuah Jetty",
    badge: "Most Popular",
    rating: 4.9,
    reviews: 164,
    features: ["Free Airport Delivery", "Unlimited Mileage", "Full A/C", "CDW Insurance Included"],
  },
  {
    id: "car-langkawi-innova",
    title: "Toyota Innova Crysta 2.0 (A)",
    category: "Premium MPV",
    price: "$45.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/36/0688c1b9-9082-4aca-a827-7b132460f604_toyota_innova_crysta_a__R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "2.0L Dual VVT-i",
    luggage: "4 Bags",
    location: "Langkawi & Kuala Lumpur",
    badge: "Family Choice",
    rating: 4.8,
    reviews: 112,
    features: ["Captain Seats", "Child Seat Friendly", "Bluetooth Audio", "Zero Deposit Option"],
  },
  {
    id: "car-langkawi-veloz",
    title: "Toyota Veloz 1.5 (A)",
    category: "SUV",
    price: "$36.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/35/154ad5c6-4f31-418e-b318-07446cea0370_toyota_veloz_a_R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "1.5L Dual VVT-i",
    luggage: "3 Bags",
    location: "Langkawi, Malaysia",
    badge: "New Model",
    rating: 4.9,
    reviews: 94,
    features: ["Keyless Push Start", "Apple CarPlay & Android Auto", "Reverse Camera", "24/7 Roadside Assist"],
  },
  {
    id: "car-langkawi-nbox",
    title: "Honda Nbox 660cc (A)",
    category: "Compact",
    price: "$22.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/26/c8ffa05b-1c27-4c6b-92ae-139a81a14fab_honda_n_box__R.webp",
    seats: "4 Seater",
    transmission: "Automatic",
    engine: "660cc Turbo",
    luggage: "2 Bags",
    location: "Langkawi, Malaysia",
    badge: "Best Fuel Economy",
    rating: 4.9,
    reviews: 128,
    features: ["Power Sliding Doors", "Ultra Fuel Efficient", "Easy Island Parking", "Cruise Control"],
  },
  {
    id: "car-langkawi-serena",
    title: "Nissan Serena 2.0 (A)",
    category: "Luxury Van",
    price: "$42.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/25/1035b376-2b8d-4348-b275-ef56842f240d_nissan_serenaa_R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "2.0L Hybrid",
    luggage: "4 Bags",
    location: "Langkawi, Malaysia",
    badge: "Executive Van",
    rating: 4.8,
    reviews: 82,
    features: ["Dual Sunroof", "Eco Hybrid", "Hands-Free Sliding Doors", "USB Chargers in All Rows"],
  },
  {
    id: "car-langkawi-avanza",
    title: "Toyota Avanza 1.5 (A)",
    category: "MPV",
    price: "$32.00",
    unit: "Day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/43/eac0d5a3-0064-4e37-911e-89e9168ad4a3_toyota_avanza_a__R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "1.5L Petrol",
    luggage: "3 Bags",
    location: "Langkawi, Malaysia",
    badge: "Great Value",
    rating: 4.7,
    reviews: 79,
    features: ["Dual Air Condition", "Spacious Boot Space", "Power Windows", "Comprehensive Insurance"],
  },
];

// 8) Authentic Airport Transfer Fleet from TripGoAsia (/en/transfers)
const TRIPGO_TRANSFER_FLEET: AuthenticVehicle[] = [
  {
    id: "transfer-honda-city",
    title: "Honda City or Similar",
    category: "Sedan",
    price: "$19.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/55/6c64941b-6188-4628-b8bf-6b11404ac593_honda_cityyy_R.webp",
    seats: "4 Passengers",
    transmission: "Chauffeur",
    engine: "Sedan",
    luggage: "2 Luggage",
    location: "KLIA / Langkawi Airport",
    badge: "Top Sedan",
    rating: 4.9,
    reviews: 215,
    features: ["Meet & Greet with Name Sign", "Flight Delay Waiting (60m free)", "Toll & Fuel Included", "Direct Hotel Drop-off"],
  },
  {
    id: "transfer-18-seater-van",
    title: "18-Seater Van (Placer / Joylong)",
    category: "Minibus",
    price: "$58.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/56/699b7873-6320-4882-a209-b2765cec913c_placer_xx_R.webp",
    seats: "18 Passengers",
    transmission: "Chauffeur",
    engine: "Commercial Van",
    luggage: "12 Luggage",
    location: "Kuala Lumpur & Langkawi",
    badge: "Group Choice",
    rating: 4.9,
    reviews: 88,
    features: ["Dedicated Luggage Trailer", "Microphone Onboard", "Air-conditioned Overhead Vents", "Corporate Transfers"],
  },
  {
    id: "transfer-bezza",
    title: "Bezza or Similar",
    category: "Compact Sedan",
    price: "$15.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/60/3631bfb2-482e-48e6-a011-872674e6d832_bezza_or_similarr_R.webp",
    seats: "4 Passengers",
    transmission: "Chauffeur",
    engine: "Compact Sedan",
    luggage: "2 Luggage",
    location: "Langkawi Airport",
    badge: "Best Economy",
    rating: 4.8,
    reviews: 142,
    features: ["Lowest Fixed Fare", "English Speaking Driver", "Clean Air-Conditioned Interior", "Instant SMS Updates"],
  },
  {
    id: "transfer-toyota-hiace",
    title: "Toyota Hiace or Similar",
    category: "Van",
    price: "$38.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/54/0dff7229-01a2-4915-adf6-253cd1f12bc3_toyota_hiacccce_R.webp",
    seats: "10 Passengers",
    transmission: "Chauffeur",
    engine: "Minivan",
    luggage: "6 Luggage",
    location: "All Major Malaysia Airports",
    badge: "Family Van",
    rating: 4.9,
    reviews: 176,
    features: ["High Roof Cabin", "Reclining Passenger Seats", "Luggage Space in Rear", "Complimentary Bottled Water"],
  },
  {
    id: "transfer-perodua-alza",
    title: "Alza or Similar",
    category: "MPV",
    price: "$24.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/59/5098ade2-a6db-414d-9a64-12a9afb0c30c_alzaaaa_R.webp",
    seats: "6 Passengers",
    transmission: "Chauffeur",
    engine: "MPV",
    luggage: "4 Luggage",
    location: "Langkawi & Penang",
    badge: "Smart MPV",
    rating: 4.8,
    reviews: 120,
    features: ["Child Friendly", "Smooth Highway Suspension", "Meet & Greet at Gate", "All Parking & Tolls Paid"],
  },
  {
    id: "transfer-44-seater-coach",
    title: "44-Seater Coach with Tour Guide",
    category: "Luxury Coach",
    price: "$115.00",
    unit: "Trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/57/fd76eb4b-e5ea-4279-acfd-3161cd878de5_44_seater_couchh_R.webp",
    seats: "44 Passengers",
    transmission: "Chauffeur",
    engine: "Touring Coach",
    luggage: "40 Luggage",
    location: "West Malaysia Nationwide",
    badge: "Delegation Coach",
    rating: 5.0,
    reviews: 64,
    features: ["Professional Licensed Tour Guide", "Air Suspension & Reclining Seats", "PA System & TV Screens", "Large Under-Belly Cargo Bays"],
  },
];

// 9) Authentic Featured Hotels with CloudFront Images
const TRIPGO_HOTELS: AuthenticHotel[] = [
  {
    id: "hotel-pelangi-langkawi",
    title: "Pelangi Beach Resort & Spa, Langkawi",
    location: "Pantai Cenang, Langkawi, Malaysia",
    city: "Langkawi",
    price: "$165.00",
    unit: "Night",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/eafb2070-15d5-49e7-bb38-57724bf4fad4_hotel_tripgo_1_R.webp",
    rating: 4.9,
    reviews: 384,
    badge: "5-Star Beachfront",
    starRating: "5★",
    features: ["Private White Sand Beach", "Malay-Style Wooden Chalets", "2 Free-Form Lagoon Pools", "Oceanfront Dining"],
  },
  {
    id: "hotel-ritz-langkawi",
    title: "The Ritz-Carlton, Langkawi",
    location: "Jalan Pantai Kok, Teluk Nibong, Langkawi",
    city: "Langkawi",
    price: "$320.00",
    unit: "Night",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/1329cf8e-a8b3-43bf-8894-c375c28d0ea2_hotel_tripgo_2_R.webp",
    rating: 5.0,
    reviews: 290,
    badge: "Ultra Luxury",
    starRating: "5★",
    features: ["Private Overwater Spa", "Adult-Only Horizon Pool", "Rainforest Villas with Pool", "Michelin-Standard Dining"],
  },
  {
    id: "hotel-mandarin-kl",
    title: "Mandarin Oriental, Kuala Lumpur",
    location: "Kuala Lumpur City Centre (KLCC), Malaysia",
    city: "Kuala Lumpur",
    price: "$195.00",
    unit: "Night",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/d5a9f3a8-cc1c-4ddb-9770-3488ec40e1ad_hotel_tripgo_3_R.webp",
    rating: 4.9,
    reviews: 450,
    badge: "Twin Towers View",
    starRating: "5★",
    features: ["Direct KLCC Park Access", "Infinity Pool Facing Skyline", "Award-Winning Luxury Spa", "Butler Floor Service"],
  },
  {
    id: "hotel-banyan-bangkok",
    title: "Banyan Tree Bangkok",
    location: "Sathorn Road, Bangkok, Thailand",
    city: "Bangkok",
    price: "$175.00",
    unit: "Night",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/2bf21494-273a-4168-ab8f-20a35a8beb9f_hotel_tripgo_4_R.webp",
    rating: 4.8,
    reviews: 310,
    badge: "Rooftop Icon",
    starRating: "5★",
    features: ["Vertigo & Moon Bar Rooftop", "Holistic Banyan Tree Spa", "Suites with River Views", "Complimentary Tuk-Tuk Service"],
  },
];

// 10) Authentic Malaysia Holiday Packages with CloudFront Images
const TRIPGO_HOLIDAYS: AuthenticHoliday[] = [
  {
    id: "pkg-langkawi-getaway",
    title: "4D3N Langkawi Tropical Island Paradise Getaway",
    duration: "4 Days / 3 Nights",
    location: "Langkawi, Malaysia",
    price: "$349.00",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/5f9b0b54-2d6a-4f05-9921-f4a370136111_langkawi_main_holiday_sliderrr_R.webp",
    badge: "Best Seller",
    highlights: ["3 Nights 5-Star Beachfront Resort", "Kilim Mangrove Boat Cruise & Eagles", "Sunset Dinner Cruise with BBQ", "Airport Return Private Chauffeur"],
  },
  {
    id: "pkg-kl-genting-combo",
    title: "5D4N Kuala Lumpur & Genting Highlands Discovery",
    duration: "5 Days / 4 Nights",
    location: "Kuala Lumpur & Genting, Malaysia",
    price: "$429.00",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/ec77f13c-cee9-4074-935c-f0715136c8ce_kuala_lumpurmain_holiday_slider_R.webp",
    badge: "Family Favorite",
    highlights: ["Twin Towers & KL City Tour", "Awana SkyWay Gondola Experience", "Genting SkyWorlds Theme Park", "Private Intercity Transfers"],
  },
  {
    id: "pkg-bangkok-phuket-explorer",
    title: "6D5N Bangkok & Phuket Exotic Explorer",
    duration: "6 Days / 5 Nights",
    location: "Bangkok & Phuket, Thailand",
    price: "$599.00",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/BannerStaticData/imageId/5636909e-e261-4838-8a0a-9589ef0b074b_bangkok_signature_holidays_R.webp",
    badge: "Signature Tour",
    highlights: ["Chao Phraya Luxury Dinner Cruise", "Grand Palace & Wat Arun Temples", "Phi Phi Islands Speedboat Excursion", "Domestic Flights & Transfers"],
  },
];

export default function TravelProModuleSections({
  activeTab,
  resolvedPrimary,
  onSelectCityFilter,
  onBookNow,
}: TravelProModuleSectionsProps) {
  const router = useRouter();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user } = useAuth();

  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const cityScrollRef = useRef<HTMLDivElement>(null);

  const normalizedTab = useMemo(() => {
    const t = (activeTab || "TOUR").toUpperCase();
    if (t.includes("CAR")) return "CARRENTAL";
    if (t.includes("TRANS")) return "TRANSFER";
    if (t.includes("HOTEL")) return "HOTEL";
    if (t.includes("PACK") || t.includes("HOLI")) return "PACKAGE";
    return "TOUR";
  }, [activeTab]);

  // Filter cities by selected country
  const filteredCities = useMemo(() => {
    if (selectedCountry === "all") return BEST_CITIES_TO_VISIT;
    return BEST_CITIES_TO_VISIT.filter((c) => {
      if (selectedCountry === "malaysia") return c.country.toLowerCase() === "malaysia";
      if (selectedCountry === "thailand") return c.country.toLowerCase() === "thailand";
      if (selectedCountry === "indonesia") return c.country.toLowerCase() === "indonesia";
      if (selectedCountry === "singapore") return c.country.toLowerCase() === "singapore";
      if (selectedCountry === "uae") return c.country.toLowerCase().includes("emirates");
      if (selectedCountry === "australia") return c.country.toLowerCase() === "australia";
      return true;
    });
  }, [selectedCountry]);

  // Wishlist click handler
  const handleWishlistClick = (
    e: React.MouseEvent,
    tour: AuthenticTourItem
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    toggleItemWishlist({
      id: tour.id,
      type: "tour",
      title: tour.title,
      subtitle: `${tour.city} - ${tour.category}`,
      image: tour.image,
      location: tour.city,
      price: `$${tour.price}`,
      rating: 4.9,
      badge: tour.tag,
      link: tour.route,
    });
  };

  // Reusable Activity Card Renderer exactly matching live TripGoAsia site (section_S2.html)
  const renderActivityCard = (activity: AuthenticTourItem) => {
    const wishlisted = isWishlisted(activity.id);

    return (
      <div
        key={activity.id}
        className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-3 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      >
        <Link href={activity.route} className="block relative">
          <div className="relative mb-3 h-[140px] sm:h-[185px] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-100">
            <img
              src={activity.image}
              alt={activity.title}
              className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105 group-hover:brightness-90"
            />
            <button
              type="button"
              onClick={(e) => handleWishlistClick(e, activity)}
              className="absolute right-2 top-2 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/85 shadow-md hover:bg-white transition-colors"
              title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              aria-label="Wishlist toggle"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={wishlisted ? "#e11d48" : "none"}
                stroke={wishlisted ? "#e11d48" : "#64748b"}
                strokeWidth="1.8"
                className="h-4 w-4 sm:h-4.5 sm:w-4.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                />
              </svg>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="line-clamp-2 text-sm sm:text-base font-semibold text-[#191919] group-hover:text-orange-600 transition-colors leading-snug">
              {activity.title}
            </h4>
            <div className="text-xs font-bold text-orange-600">
              {activity.tag || activity.category}
            </div>

            {activity.originalPrice > 0 ? (
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-[11px] font-medium text-gray-500">From</span>
                <span className="text-xs text-gray-500 line-through">
                  ${activity.originalPrice.toFixed(2)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center gap-2 mt-1">
              <span className="text-base sm:text-lg font-bold text-gray-900">
                ${activity.price.toFixed(2)}
              </span>
              {activity.discountPercent > 0 && (
                <div className="flex items-center gap-1 rounded bg-[#1F9E45] px-1.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  Save {activity.discountPercent}%
                </div>
              )}
            </div>
          </div>
        </Link>

        {/* Action Row */}
        <div className="mt-3.5 pt-2.5 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={activity.route}
            className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
          >
            Details →
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onBookNow) {
                onBookNow({
                  id: activity.id,
                  moduleCode: "TOUR",
                  brandKey: "travelpro",
                  title: activity.title,
                  subtitle: `${activity.city} - ${activity.category}`,
                  location: `${activity.city}, Malaysia`,
                  image: activity.image,
                  rating: 4.9,
                  price: `$${activity.price.toFixed(2)}`,
                  unit: "per person",
                  features: activity.features,
                });
              } else {
                router.push(activity.route);
              }
            }}
            className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition"
          >
            Book Now
          </button>
        </div>
      </div>
    );
  };

  // Reusable Vehicle Card Renderer (Car Rental & Transfers)
  const renderVehicleCard = (vehicle: AuthenticVehicle, moduleType: "CARRENTAL" | "TRANSFER") => {
    const route = moduleType === "CARRENTAL" ? `/car-rental/${vehicle.id}` : `/transfers/${vehicle.id}`;

    return (
      <div
        key={vehicle.id}
        className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
      >
        <Link href={route} className="block relative">
          <div className="relative mb-3 h-[155px] sm:h-[185px] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-gray-50 flex items-center justify-center p-2">
            <img
              src={vehicle.image}
              alt={vehicle.title}
              className="h-full w-full object-contain brightness-95 transition-all duration-500 group-hover:scale-105"
            />
            <span className="absolute top-2 left-2 rounded-full bg-[#FF932C] px-2.5 py-0.5 text-[10px] font-extrabold text-white uppercase shadow-sm">
              {vehicle.badge}
            </span>
            <span className="absolute top-2 right-2 rounded-md bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1">
              <span>★</span>
              <span>{vehicle.rating}</span>
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h4 className="line-clamp-1 text-base font-bold text-[#191919] group-hover:text-orange-600 transition-colors">
              {vehicle.title}
            </h4>
            <div className="text-xs font-semibold text-slate-500">
              {vehicle.category} • {vehicle.location}
            </div>

            {/* Spec Icons */}
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <span className="flex items-center gap-1.5">
                <span>👥</span>
                <span>{vehicle.seats}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>🧳</span>
                <span>{vehicle.luggage}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>⚙️</span>
                <span>{vehicle.transmission}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span>⛽</span>
                <span>{vehicle.engine}</span>
              </span>
            </div>

            {/* Highlights */}
            <div className="mt-2 flex flex-wrap gap-1">
              {vehicle.features.slice(0, 2).map((feat, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-orange-50 text-[10px] font-bold text-orange-700 px-2 py-0.5"
                >
                  ✓ {feat}
                </span>
              ))}
            </div>

            {/* Price Row */}
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900">{vehicle.price}</span>
              <span className="text-xs text-slate-500 font-medium">/ {vehicle.unit}</span>
            </div>
          </div>
        </Link>

        {/* Action Row */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={route}
            className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
          >
            Vehicle Details →
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onBookNow) {
                onBookNow({
                  id: vehicle.id,
                  moduleCode: moduleType,
                  brandKey: "travelpro",
                  title: vehicle.title,
                  subtitle: `${vehicle.seats} • ${vehicle.category}`,
                  location: vehicle.location,
                  image: vehicle.image,
                  rating: vehicle.rating,
                  price: vehicle.price,
                  unit: `per ${vehicle.unit.toLowerCase()}`,
                  features: vehicle.features,
                });
              } else {
                router.push(route);
              }
            }}
            className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition"
          >
            Select Vehicle
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="mx-auto mt-8 sm:mt-12 max-w-6xl px-4 sm:px-6 space-y-14">
      {/* ========================================================
          1) BEST CITIES TO VISIT (Matching section_S1.html)
          ======================================================== */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FF932C]">
              <span>🧭</span>
              <span>DISCOVER DESTINATIONS</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Best Cities to Visit
            </h2>
          </div>
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <span className="text-xs font-semibold text-slate-500 hidden md:inline">
              Live temperatures & curated attractions
            </span>
            {/* Scroll Navigation Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => cityScrollRef.current?.scrollBy({ left: -360, behavior: "smooth" })}
                className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-orange-50 hover:border-orange-300 hover:text-[#FF932C] transition-all text-sm font-bold active:scale-95"
                aria-label="Scroll cities left"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => cityScrollRef.current?.scrollBy({ left: 360, behavior: "smooth" })}
                className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-orange-50 hover:border-orange-300 hover:text-[#FF932C] transition-all text-sm font-bold active:scale-95"
                aria-label="Scroll cities right"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        {/* Country Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 pt-1 no-scrollbar -mx-1 px-1">
          {ASIAN_COUNTRY_FILTERS.map((country) => {
            const isSelected = selectedCountry === country.id;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => {
                  setSelectedCountry(country.id);
                  if (onSelectCityFilter && country.id !== "all") {
                    onSelectCityFilter(country.name);
                  }
                  // Scroll carousel back to start when filtering country
                  cityScrollRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isSelected
                    ? "bg-[#FF932C] text-white shadow-md ring-2 ring-orange-300"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                }`}
              >
                {country.name}
              </button>
            );
          })}
        </div>

        {/* City Cards Single Row Horizontal Carousel matching TripGoAsia */}
        <div className="relative group/cities mt-4">
          {/* Floating Left Arrow on Hover */}
          <button
            type="button"
            onClick={() => cityScrollRef.current?.scrollBy({ left: -360, behavior: "smooth" })}
            className="hidden sm:flex absolute -left-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md border border-slate-200 hover:bg-[#FF932C] hover:text-white hover:border-[#FF932C] transition-all opacity-0 group-hover/cities:opacity-100 font-bold text-lg"
            aria-label="Previous cities"
          >
            ‹
          </button>

          {/* Single Row Horizontal Cards Container with smooth swipe/scroll */}
          <div
            ref={cityScrollRef}
            className="no-scrollbar flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2 px-1 -mx-1"
          >
            {filteredCities.map((city) => {
              const isSelected = selectedCity.toLowerCase() === city.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedCity("all");
                    } else {
                      setSelectedCity(city.id);
                      if (onSelectCityFilter) onSelectCityFilter(city.name);
                    }
                  }}
                  className={`group relative flex flex-col justify-between w-[165px] sm:w-[185px] md:w-[195px] shrink-0 snap-start rounded-2xl bg-[#F7F7F7] border border-gray-100 p-2.5 sm:p-3 hover:bg-white hover:shadow-xl transition-all duration-300 text-left ${
                    isSelected ? "ring-2 ring-orange-500 shadow-md bg-white" : ""
                  }`}
                >
                  <div className="relative h-[115px] sm:h-[135px] w-full overflow-hidden rounded-xl bg-gray-200">
                    <img
                      src={city.image}
                      alt={city.name}
                      className="h-full w-full object-cover brightness-95 transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="mt-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="line-clamp-1 text-xs sm:text-sm font-bold text-gray-800 group-hover:text-orange-600 transition-colors">
                        Things to do in {city.name}
                      </h3>
                      <span className="text-[11px] sm:text-xs text-[#9A9A9A] font-normal block truncate">
                        {city.country}
                      </span>
                    </div>
                    {/* Weather & Arrow Row */}
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-600 pt-1.5 border-t border-gray-200/60">
                      <div className="flex items-center gap-1 font-medium">
                        <span className="text-amber-500">☀️</span>
                        <span className="text-[11px] font-semibold">{city.weather}</span>
                      </div>
                      <span className="text-slate-400 group-hover:text-orange-600 transition-colors font-bold">
                        →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floating Right Arrow on Hover */}
          <button
            type="button"
            onClick={() => cityScrollRef.current?.scrollBy({ left: 360, behavior: "smooth" })}
            className="hidden sm:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md border border-slate-200 hover:bg-[#FF932C] hover:text-white hover:border-[#FF932C] transition-all opacity-0 group-hover/cities:opacity-100 font-bold text-lg"
            aria-label="Next cities"
          >
            ›
          </button>
        </div>
      </div>

      {/* ========================================================
          MODULE CONTENT DISPLAY (Based on activeTab)
          ======================================================== */}

      {/* 2A) ATTRACTIONS MODULE (Default) */}
      {normalizedTab === "TOUR" && (
        <div className="space-y-12">
          {/* Best Activities in Langkawi */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                PARADISE ISLAND SIGNATURE
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Langkawi
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Explore Kilim Geoforest mangrove boat cruises, jet cars, speedboat island hopping, sunset dinner cruises & ATV rides.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {LANGKAWI_ACTIVITIES.map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Kuala Lumpur */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                MALAYSIAN METROPOLIS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Kuala Lumpur
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Bird park walk-in aviaries, Sunway Lagoon water coasters, Twin Towers & Aquaria KLCC tunnel passes.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {KL_ACTIVITIES.map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Genting Highlands */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                MOUNTAIN ENTERTAINMENT
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Genting Highlands
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Snow World sub-zero toboggans, Skytropolis indoor coasters, SkyWorlds movie theme park & Awana SkyWay gondolas.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {GENTING_ACTIVITIES.map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Bangkok */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                SIAMESE CAPITAL & RIVER EXPERIENCES
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Bangkok
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Chao Phraya Princess luxury buffet cruises, Jurassic World experience & Calypso cabaret spectacles.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {BANGKOK_ACTIVITIES.map(renderActivityCard)}
            </div>
          </div>

          {/* Best Activities in Phuket */}
          <div>
            <div className="mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                ANDAMAN ISLAND GEMS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Best Activities in Phuket
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Ethical elephant mud baths, James Bond island canoeing, jet ski tours & jungle river rafting.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {PHUKET_ACTIVITIES.map(renderActivityCard)}
            </div>
          </div>
        </div>
      )}

      {/* 2B) CAR RENTAL MODULE */}
      {normalizedTab === "CARRENTAL" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                OFFICIAL LANGKAWI CAR FLEET
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Explore Langkawi Car Rentals
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Reliable self-drive vehicles with free airport delivery, comprehensive insurance & unlimited mileage.
              </p>
            </div>
            <Link
              href="/car-rental"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              View Full Fleet (24+ Cars) →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRIPGO_CAR_FLEET.map((car) => renderVehicleCard(car, "CARRENTAL"))}
          </div>
        </div>
      )}

      {/* 2C) AIRPORT TRANSFERS MODULE */}
      {normalizedTab === "TRANSFER" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                PRIVATE CHAUFFEUR & AIRPORT TRANSIT
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Reliable Airport Transfers
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Punctual meet & greet at arrivals, fixed transparent rates, 60-minute complimentary flight delay waiting.
              </p>
            </div>
            <Link
              href="/transfers"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              Book Airport Transfer →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRIPGO_TRANSFER_FLEET.map((transfer) => renderVehicleCard(transfer, "TRANSFER"))}
          </div>
        </div>
      )}

      {/* 2D) HOTELS MODULE */}
      {normalizedTab === "HOTEL" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                LUXURY RESORTS & BOUTIQUE STAYS
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Find your Perfect Stay
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Curated beachfront resorts in Langkawi, skyline suites in Kuala Lumpur & rooftop retreats in Bangkok.
              </p>
            </div>
            <Link
              href="/hotels"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              Explore All Hotels →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRIPGO_HOTELS.map((hotel) => (
              <div
                key={hotel.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-3.5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <Link href={`/hotels/${hotel.id}`} className="block relative">
                  <div className="relative mb-3 h-[160px] w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={hotel.image}
                      alt={hotel.title}
                      className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white uppercase shadow-sm">
                      {hotel.badge}
                    </span>
                    <span className="absolute top-2 right-2 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-amber-600 shadow-sm flex items-center gap-1">
                      <span>★</span>
                      <span>{hotel.rating}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                      {hotel.title}
                    </h4>
                    <span className="text-xs text-slate-500 block truncate mt-0.5">
                      📍 {hotel.location}
                    </span>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {hotel.features.slice(0, 2).map((f, i) => (
                        <span
                          key={i}
                          className="rounded bg-slate-50 border border-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 font-medium"
                        >
                          ✓ {f}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-lg font-black text-slate-900">{hotel.price}</span>
                      <span className="text-xs text-slate-500 font-medium">/ {hotel.unit}</span>
                    </div>
                  </div>
                </Link>

                <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between">
                  <Link
                    href={`/hotels/${hotel.id}`}
                    className="text-xs font-bold text-slate-700 hover:text-orange-600 transition"
                  >
                    View Rooms →
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (onBookNow) {
                        onBookNow({
                          id: hotel.id,
                          moduleCode: "HOTEL",
                          brandKey: "travelpro",
                          title: hotel.title,
                          subtitle: hotel.location,
                          location: hotel.location,
                          image: hotel.image,
                          rating: hotel.rating,
                          price: hotel.price,
                          unit: `per ${hotel.unit.toLowerCase()}`,
                          features: hotel.features,
                        });
                      } else {
                        router.push(`/hotels/${hotel.id}`);
                      }
                    }}
                    className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition"
                  >
                    Book Room
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2E) HOLIDAYS MODULE */}
      {normalizedTab === "PACKAGE" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#FF932C]">
                CURATED VACATION PACKAGES
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
                Malaysia Holiday Packages
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Handcrafted multi-day itineraries with luxury resort stays, daily guided tours, sightseeing and VIP private transfers.
              </p>
            </div>
            <Link
              href="/packages"
              className="text-xs font-bold text-[#FF932C] hover:underline shrink-0"
            >
              Browse All Packages →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRIPGO_HOLIDAYS.map((pkg) => (
              <div
                key={pkg.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <Link href={`/packages/${pkg.id}`} className="block relative">
                  <div className="relative mb-3 h-[180px] w-full overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="h-full w-full object-cover brightness-95 transition-all duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FF932C] px-3 py-0.5 text-[11px] font-black text-white shadow-sm">
                      {pkg.badge}
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-white">
                      ⏳ {pkg.duration}
                    </span>
                  </div>

                  <div>
                    <h4 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
                      {pkg.title}
                    </h4>
                    <span className="text-xs text-slate-500 block mt-1">
                      📍 {pkg.location}
                    </span>

                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      {pkg.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold shrink-0">✓</span>
                          <span className="line-clamp-1">{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                          From
                        </span>
                        <span className="text-2xl font-black text-slate-900">{pkg.price}</span>
                        <span className="text-xs text-slate-500 font-medium"> / person</span>
                      </div>
                      <span className="rounded-lg bg-[#FF932C] hover:bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition">
                        View Itinerary
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
