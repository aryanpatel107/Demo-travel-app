import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { DemoModuleItem } from "@/data/moduleDemoData";
import { useWishlist } from "@/contexts/WishlistContext";

interface TripGoModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  onSelectCityFilter: (city: string) => void;
  onBookNow: (item: DemoModuleItem) => void;
}

// 1) 12 Authentic City Destinations from TripGoAsia Homepage
const BEST_CITIES_TO_VISIT = [
  {
    id: "langkawi",
    name: "Langkawi",
    country: "Malaysia",
    weather: "24.7 32.2°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/5b97400d-0e7a-4884-840d-a8d4ed9cf970_langkawiiiiii_R.webp",
  },
  {
    id: "kuala-lumpur",
    name: "Kuala Lumpur",
    country: "Malaysia",
    weather: "24.3 30.1°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/69aa0fd4-98c4-4f6d-a5db-6c1fcbd4c6c2_kuala_R.webp",
  },
  {
    id: "genting-highlands",
    name: "Genting Highlands",
    country: "Malaysia",
    weather: "12.2 20.1°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/46f97b88-f701-4a6e-99f3-01a12c165912_gentingggg_R.webp",
  },
  {
    id: "bangkok",
    name: "Bangkok",
    country: "Thailand",
    weather: "26.8 34.2°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/6c8b7efe-8337-45bb-ba16-5fef0cdd0a65_bangggkokkkkk_R.webp",
  },
  {
    id: "phuket",
    name: "Phuket",
    country: "Thailand",
    weather: "26.3 30.7°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/7965d2a2-d1a6-45f5-a56b-03d5cb9c76eb_phuket_R.webp",
  },
  {
    id: "chiang-mai",
    name: "Chiang Mai",
    country: "Thailand",
    weather: "23.2 33.5°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/32c38725-00c7-493e-bf94-fe548d5b1c6f_chianng_mai_R.webp",
  },
  {
    id: "jakarta",
    name: "Jakarta",
    country: "Indonesia",
    weather: "25.0 33.9°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/a8dbec68-e587-46f7-97b9-0778f9100498_jakarta_R.webp",
  },
  {
    id: "singapore",
    name: "Singapore",
    country: "Singapore",
    weather: "25.1 33.2°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/8bd764f3-e808-4362-9aaf-032d5431bb1f_singaporeee_R.webp",
  },
  {
    id: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    weather: "24.7 35.9°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/c851b25e-5887-42e2-a1b5-d8f572a67450_Dubai_R.webp",
  },
  {
    id: "abu-dhabi",
    name: "Abu Dhabi",
    country: "United Arab Emirates",
    weather: "25.9 34.5°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/4443c23e-7f2b-4207-87bf-018ca0a2e31d_Abu-Dhabi_R.webp",
  },
  {
    id: "sydney",
    name: "Sydney",
    country: "Australia",
    weather: "18.0 23.2°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/60f61ce0-455e-40f6-ab6b-7f47c9a0dfd3_sydneyyyyyy_R.webp",
  },
  {
    id: "melbourne",
    name: "Melbourne",
    country: "Australia",
    weather: "14.1 19.0°",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/LocationImageMaster/ea44d658-d868-4a85-8d6a-23bfc516d8f6_melbourbne_R.webp",
  },
];

const COUNTRY_FILTERS = [
  { id: "all", name: "All" },
  { id: "malaysia", name: "Malaysia" },
  { id: "thailand", name: "Thailand" },
  { id: "indonesia", name: "Indonesia" },
  { id: "singapore", name: "Singapore" },
  { id: "uae", name: "United Arab Emirates" },
  { id: "australia", name: "Australia" },
];

// 2) Authentic Langkawi Activities
const LANGKAWI_ACTIVITIES = [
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
    route: "/tours/act-langkawi-mangrove",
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
    route: "/tours/act-langkawi-cable-car",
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
    route: "/tours/act-langkawi-jetcar-sunset",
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
    route: "/tours/act-langkawi-island-hopping",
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
    route: "/tours/act-langkawi-underwater-world",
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
    route: "/tours/act-langkawi-sunset-cruise",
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
    route: "/tours/act-langkawi-atv",
  },
];

// 3) Authentic Car Rental Fleet
const TRIPGO_CAR_FLEET = [
  {
    id: "car-langkawi-alza",
    title: "Perodua Alza New Variant 1.5 (A)",
    category: "MPV",
    price: "$28.00",
    unit: "day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/37/59a7eec4-795d-4d03-b84c-b0be0d09307b_perodua_alza_new_variant_a__R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "1.5L Petrol",
    luggage: "3 Bags",
    location: "Langkawi Airport & Kuah Jetty",
    badge: "Popular MPV",
    rating: 4.9,
    features: ["Free Airport Delivery", "Unlimited Mileage", "Full A/C", "CDW Insurance Included"],
  },
  {
    id: "car-langkawi-innova",
    title: "Toyota Innova Crysta 2.0 (A)",
    category: "Premium MPV",
    price: "$45.00",
    unit: "day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/36/0688c1b9-9082-4aca-a827-7b132460f604_toyota_innova_crysta_a__R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "2.0L Dual VVT-i",
    luggage: "4 Bags",
    location: "Langkawi & Kuala Lumpur",
    badge: "Family Choice",
    rating: 4.8,
    features: ["Captain Seats", "Child Seat Friendly", "Bluetooth Audio", "Zero Deposit Option"],
  },
  {
    id: "car-langkawi-veloz",
    title: "Toyota Veloz 1.5 (A)",
    category: "SUV",
    price: "$36.00",
    unit: "day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/35/154ad5c6-4f31-418e-b318-07446cea0370_toyota_veloz_a_R.webp",
    seats: "7 Seater",
    transmission: "Automatic",
    engine: "1.5L Dual VVT-i",
    luggage: "3 Bags",
    location: "Langkawi, Malaysia",
    badge: "New Variant",
    rating: 4.9,
    features: ["Keyless Push Start", "Apple CarPlay", "Reverse Camera", "24/7 Roadside Assist"],
  },
  {
    id: "car-langkawi-nbox",
    title: "Honda Nbox Custom 0.7 (A)",
    category: "Compact",
    price: "$22.00",
    unit: "day",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/26/c8ffa05b-1c27-4c6b-92ae-139a81a14fab_honda_n_box__R.webp",
    seats: "4 Seater",
    transmission: "Automatic",
    engine: "660cc Turbo",
    luggage: "2 Bags",
    location: "Langkawi, Malaysia",
    badge: "Easy Park",
    rating: 4.7,
    features: ["Power Sliding Doors", "Ultra Fuel Efficient", "Easy Island Parking", "Cruise Control"],
  },
];

// 4) Authentic Airport Transfer Fleet
const TRIPGO_TRANSFER_FLEET = [
  {
    id: "transfer-honda-city",
    title: "Honda City or Similar",
    category: "Sedan",
    price: "$19.00",
    unit: "trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/55/6c64941b-6188-4628-b8bf-6b11404ac593_honda_cityyy_R.webp",
    seats: "4 Passengers",
    luggage: "2 Luggage",
    location: "KLIA / Langkawi Airport",
    badge: "Top Sedan",
    rating: 4.9,
    features: ["Meet & Greet with Name Sign", "Flight Delay Waiting (60m free)", "Toll & Fuel Included"],
  },
  {
    id: "transfer-18-seater-van",
    title: "18-Seater Van (Placer / Joylong)",
    category: "Minibus",
    price: "$58.00",
    unit: "trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/56/699b7873-6320-4882-a209-b2765cec913c_placer_xx_R.webp",
    seats: "18 Passengers",
    luggage: "12 Luggage",
    location: "Kuala Lumpur & Langkawi",
    badge: "Group Choice",
    rating: 4.9,
    features: ["Dedicated Luggage Space", "Air-conditioned Overhead Vents", "Corporate Transfers"],
  },
  {
    id: "transfer-bezza",
    title: "Bezza or Similar",
    category: "Compact Sedan",
    price: "$15.00",
    unit: "trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/60/3631bfb2-482e-48e6-a011-872674e6d832_bezza_or_similarr_R.webp",
    seats: "4 Passengers",
    luggage: "2 Luggage",
    location: "Langkawi Airport",
    badge: "Best Economy",
    rating: 4.8,
    features: ["Lowest Fixed Fare", "English Speaking Driver", "Clean Air-Conditioned Interior"],
  },
  {
    id: "transfer-toyota-hiace",
    title: "Toyota Hiace or Similar",
    category: "Van",
    price: "$38.00",
    unit: "trip",
    image: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/TransferVehicleMedia/54/0dff7229-01a2-4915-adf6-253cd1f12bc3_toyota_hiacccce_R.webp",
    seats: "10 Passengers",
    luggage: "6 Luggage",
    location: "All Major Malaysia Airports",
    badge: "Family Van",
    rating: 4.9,
    features: ["High Roof Cabin", "Reclining Passenger Seats", "Complimentary Bottled Water"],
  },
];

export default function TripGoModuleSections({
  activeTab,
  resolvedPrimary,
  onSelectCityFilter,
  onBookNow,
}: TripGoModuleSectionsProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [selectedCountry, setSelectedCountry] = useState<string>("all");

  const normalizedTab = useMemo(() => {
    const t = (activeTab || "TOUR").toUpperCase();
    if (t.includes("CAR")) return "CARRENTAL";
    if (t.includes("TRANS")) return "TRANSFER";
    if (t.includes("HOTEL")) return "HOTEL";
    if (t.includes("PACK") || t.includes("HOLI")) return "PACKAGE";
    return "TOUR";
  }, [activeTab]);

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

  return (
    <View style={styles.container}>
      {/* ========================================================
          1) BEST CITIES TO VISIT (Matching section_S1.html)
          ======================================================== */}
      <View style={styles.sectionHeader}>
        <View style={styles.badgeRow}>
          <Ionicons name="compass" size={14} color="#FF932C" />
          <Text style={styles.badgeText}>DISCOVER DESTINATIONS</Text>
        </View>
        <Text style={styles.sectionTitle}>Best Cities to Visit</Text>
        <Text style={styles.sectionSubtitle}>
          Live temperatures & curated attractions across Asia
        </Text>
      </View>

      {/* Country Filter Buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {COUNTRY_FILTERS.map((country) => {
          const isSelected = selectedCountry === country.id;
          return (
            <Pressable
              key={country.id}
              style={[
                styles.filterPill,
                isSelected ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              onPress={() => {
                setSelectedCountry(country.id);
                if (country.id !== "all") {
                  onSelectCityFilter(country.name);
                }
              }}
            >
              <Text
                style={[
                  styles.filterPillText,
                  isSelected ? styles.filterPillTextActive : styles.filterPillTextInactive,
                ]}
              >
                {country.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* City Cards Horizontal Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cityScroll}
      >
        {filteredCities.map((city) => (
          <Pressable
            key={city.id}
            style={({ pressed }) => [
              styles.cityCard,
              pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => {
              onSelectCityFilter(city.name);
              router.push(`/tours?destination=${encodeURIComponent(city.name)}` as never);
            }}
          >
            <View style={styles.cityImageWrapper}>
              <Image
                source={{ uri: city.image }}
                style={styles.cityImage}
                contentFit="cover"
                transition={200}
              />
            </View>
            <View style={styles.cityContent}>
              <Text style={styles.cityTitle} numberOfLines={1}>
                Things to do in {city.name}
              </Text>
              <Text style={styles.cityCountry} numberOfLines={1}>
                {city.country}
              </Text>
              <View style={styles.cityFooter}>
                <View style={styles.weatherRow}>
                  <Ionicons name="sunny" size={13} color="#F59E0B" />
                  <Text style={styles.weatherText}>{city.weather}</Text>
                </View>
                <Ionicons name="arrow-forward" size={13} color="#94A3B8" />
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* ========================================================
          MODULE CONTENT DISPLAY (Based on activeTab)
          ======================================================== */}

      {/* ATTRACTIONS MODULE */}
      {normalizedTab === "TOUR" && (
        <View style={styles.moduleBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.subBadge}>PARADISE ISLAND SIGNATURE</Text>
            <Text style={styles.sectionTitle}>Best Activities in Langkawi</Text>
            <Text style={styles.sectionSubtitle}>
              Kilim Geoforest mangrove cruises, jet cars, speedboats & sunset dinner cruises
            </Text>
          </View>

          <View style={styles.activityGrid}>
            {LANGKAWI_ACTIVITIES.map((activity) => {
              const wishlisted = isWishlisted(activity.id);

              return (
                <View key={activity.id} style={styles.activityCard}>
                  <Pressable
                    style={styles.activityImageWrapper}
                    onPress={() => router.push(activity.route as never)}
                  >
                    <Image
                      source={{ uri: activity.image }}
                      style={styles.activityImage}
                      contentFit="cover"
                      transition={200}
                    />
                    <Pressable
                      style={styles.wishlistBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleItemWishlist({
                          id: activity.id,
                          type: "tour",
                          title: activity.title,
                          subtitle: `${activity.city} - ${activity.category}`,
                          image: activity.image,
                          price: `$${activity.price.toFixed(2)}`,
                          rating: 4.9,
                          badge: activity.tag,
                          link: activity.route,
                          location: activity.city,
                        });
                      }}
                      hitSlop={8}
                    >
                      <Ionicons
                        name={wishlisted ? "heart" : "heart-outline"}
                        size={17}
                        color={wishlisted ? "#E11D48" : "#475569"}
                      />
                    </Pressable>
                  </Pressable>

                  <View style={styles.activityInfo}>
                    <Text style={styles.activityName} numberOfLines={2}>
                      {activity.title}
                    </Text>
                    <Text style={styles.activityTag}>{activity.tag || activity.category}</Text>

                    {activity.originalPrice > 0 && (
                      <View style={styles.fromPriceRow}>
                        <Text style={styles.fromLabel}>From </Text>
                        <Text style={styles.strikePrice}>
                          ${activity.originalPrice.toFixed(2)}
                        </Text>
                      </View>
                    )}

                    <View style={styles.priceRow}>
                      <Text style={styles.finalPrice}>${activity.price.toFixed(2)}</Text>
                      {activity.discountPercent > 0 && (
                        <View style={styles.saveBadge}>
                          <Text style={styles.saveBadgeText}>
                            Save {activity.discountPercent}%
                          </Text>
                        </View>
                      )}
                    </View>

                    <Pressable
                      style={styles.bookBtn}
                      onPress={() => {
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
                          features: ["Instant Confirmation", "Mobile E-Voucher"],
                        });
                      }}
                    >
                      <Text style={styles.bookBtnText}>Book Now</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* CAR RENTAL MODULE */}
      {normalizedTab === "CARRENTAL" && (
        <View style={styles.moduleBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.subBadge}>OFFICIAL LANGKAWI CAR FLEET</Text>
            <Text style={styles.sectionTitle}>Explore Langkawi Car Rentals</Text>
            <Text style={styles.sectionSubtitle}>
              Self-drive fleet with free airport delivery & comprehensive insurance
            </Text>
          </View>

          <View style={styles.vehicleGrid}>
            {TRIPGO_CAR_FLEET.map((car) => (
              <View key={car.id} style={styles.vehicleCard}>
                <View style={styles.vehicleImageWrapper}>
                  <Image
                    source={{ uri: car.image }}
                    style={styles.vehicleImage}
                    contentFit="contain"
                    transition={200}
                  />
                  <View style={styles.vehicleBadge}>
                    <Text style={styles.vehicleBadgeText}>{car.badge}</Text>
                  </View>
                </View>

                <View style={styles.vehicleBody}>
                  <Text style={styles.vehicleTitle} numberOfLines={1}>
                    {car.title}
                  </Text>
                  <Text style={styles.vehicleSub} numberOfLines={1}>
                    {car.category} • {car.location}
                  </Text>

                  {/* Spec Row */}
                  <View style={styles.specGrid}>
                    <Text style={styles.specItem}>👥 {car.seats}</Text>
                    <Text style={styles.specItem}>🧳 {car.luggage}</Text>
                    <Text style={styles.specItem}>⚙️ {car.transmission}</Text>
                    <Text style={styles.specItem}>⛽ {car.engine}</Text>
                  </View>

                  <View style={styles.priceRowVehicle}>
                    <View>
                      <Text style={styles.priceVehicle}>{car.price}</Text>
                      <Text style={styles.unitVehicle}>/ {car.unit}</Text>
                    </View>

                    <Pressable
                      style={styles.bookBtnVehicle}
                      onPress={() => router.push(`/car-rental/${car.id}` as never)}
                    >
                      <Text style={styles.bookBtnVehicleText}>Rent Car</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* AIRPORT TRANSFERS MODULE */}
      {normalizedTab === "TRANSFER" && (
        <View style={styles.moduleBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.subBadge}>PRIVATE CHAUFFEUR TRANSIT</Text>
            <Text style={styles.sectionTitle}>Reliable Airport Transfers</Text>
            <Text style={styles.sectionSubtitle}>
              Punctual meet & greet arrivals with 60-min complimentary flight delay waiting
            </Text>
          </View>

          <View style={styles.vehicleGrid}>
            {TRIPGO_TRANSFER_FLEET.map((tf) => (
              <View key={tf.id} style={styles.vehicleCard}>
                <View style={styles.vehicleImageWrapper}>
                  <Image
                    source={{ uri: tf.image }}
                    style={styles.vehicleImage}
                    contentFit="contain"
                    transition={200}
                  />
                  <View style={styles.vehicleBadge}>
                    <Text style={styles.vehicleBadgeText}>{tf.badge}</Text>
                  </View>
                </View>

                <View style={styles.vehicleBody}>
                  <Text style={styles.vehicleTitle} numberOfLines={1}>
                    {tf.title}
                  </Text>
                  <Text style={styles.vehicleSub} numberOfLines={1}>
                    {tf.category} • {tf.location}
                  </Text>

                  <View style={styles.specGrid}>
                    <Text style={styles.specItem}>👥 {tf.seats}</Text>
                    <Text style={styles.specItem}>🧳 {tf.luggage}</Text>
                  </View>

                  <View style={styles.priceRowVehicle}>
                    <View>
                      <Text style={styles.priceVehicle}>{tf.price}</Text>
                      <Text style={styles.unitVehicle}>/ {tf.unit}</Text>
                    </View>

                    <Pressable
                      style={styles.bookBtnVehicle}
                      onPress={() => router.push(`/transfers/${tf.id}` as never)}
                    >
                      <Text style={styles.bookBtnVehicleText}>Book Transfer</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  badgeText: {
    color: "#FF932C",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  subBadge: {
    color: "#FF932C",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 16,
  },
  filterScroll: {
    paddingVertical: 8,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: "#FF932C",
    borderColor: "#FF932C",
  },
  filterPillInactive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  filterPillTextActive: {
    color: "#FFFFFF",
  },
  filterPillTextInactive: {
    color: "#334155",
  },
  cityScroll: {
    paddingVertical: 10,
    gap: 12,
  },
  cityCard: {
    width: 140,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    padding: 8,
  },
  cityImageWrapper: {
    width: "100%",
    height: 100,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
  },
  cityImage: {
    width: "100%",
    height: "100%",
  },
  cityContent: {
    marginTop: 8,
  },
  cityTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1E293B",
  },
  cityCountry: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 1,
  },
  cityFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  weatherRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  weatherText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#475569",
  },
  moduleBlock: {
    marginTop: 24,
  },
  activityGrid: {
    gap: 14,
    marginTop: 6,
  },
  activityCard: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  activityImageWrapper: {
    width: "100%",
    height: 160,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#F1F5F9",
    position: "relative",
  },
  activityImage: {
    width: "100%",
    height: "100%",
  },
  wishlistBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.88)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  activityInfo: {
    marginTop: 10,
  },
  activityName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 18,
  },
  activityTag: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FF932C",
    marginTop: 2,
  },
  fromPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 4,
  },
  fromLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },
  strikePrice: {
    fontSize: 11,
    color: "#94A3B8",
    textDecorationLine: "line-through",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
  },
  finalPrice: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  saveBadge: {
    backgroundColor: "#1F9E45",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  saveBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  bookBtn: {
    marginTop: 10,
    backgroundColor: "#FF932C",
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  bookBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  vehicleGrid: {
    gap: 14,
    marginTop: 6,
  },
  vehicleCard: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    overflow: "hidden",
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  vehicleImageWrapper: {
    width: "100%",
    height: 150,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    position: "relative",
  },
  vehicleImage: {
    width: "100%",
    height: "100%",
  },
  vehicleBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FF932C",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  vehicleBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  vehicleBody: {
    marginTop: 10,
  },
  vehicleTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  vehicleSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  specGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  specItem: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    minWidth: "45%",
  },
  priceRowVehicle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  priceVehicle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
  },
  unitVehicle: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },
  bookBtnVehicle: {
    backgroundColor: "#FF932C",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookBtnVehicleText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
