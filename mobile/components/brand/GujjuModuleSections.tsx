import { buildMobileDetailHref } from "@/lib/navigation";
import { getSafeImageUri, formatRating } from "@/lib/images";
import React, { useEffect, useState } from "react";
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
import { Ionicons } from "@expo/vector-icons";
import { DemoModuleItem } from "@/data/moduleDemoData";
import type {
  HotelDetail,
  PackageDetail,
  RestaurantDetail,
  TourDetail,
  TransferDetail,
  VisaDetail,
} from "@/data/detailedModuleData";
import {
  getBuildPackages,
  getCruises,
  getDestinations,
  getFlightOffers,
  getHotels,
  getPackages,
  getRestaurants,
  getTours,
  getTransfers,
  getVisas,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import { TripItem } from "@/lib/apiClient";
import { useWishlist } from "@/contexts/WishlistContext";
import { useLocalization } from "@/contexts/LocalizationContext";


const FALLBACK_SINGAPORE_ACTIVITIES = [
  {
    id: "act-singapore-universal-studios",
    title: "Universal Studios Singapore One-Day Pass",
    price: "₹5,200",
    rating: 4.9,
    badge: "Theme Park",
    tag: "Sentosa Island",
    image: "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-gardens-bay",
    title: "Gardens by the Bay: Flower Dome & Cloud Forest",
    price: "₹3,400",
    rating: 4.9,
    badge: "Nature & Flora",
    tag: "Marina Bay",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-night-safari",
    title: "Singapore Night Safari Tram Adventure",
    price: "₹3,800",
    rating: 4.8,
    badge: "Wildlife",
    tag: "Mandai Reserve",
    image: "https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-sentosa-cable-car",
    title: "Sentosa Mount Faber Cable Car Sky Pass",
    price: "₹2,400",
    rating: 4.8,
    badge: "Scenic Ride",
    tag: "HarbourFront",
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-marina-skypark",
    title: "Marina Bay Sands SkyPark Observation Deck",
    price: "₹2,650",
    rating: 4.9,
    badge: "Skyline View",
    tag: "57th Floor",
    image: "https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-river-cruise",
    title: "Singapore River Clarke Quay Historic Bumboats Cruise",
    price: "₹1,950",
    rating: 4.8,
    badge: "River Cruise",
    tag: "Clarke Quay",
    image: "https://images.unsplash.com/photo-1539656363693-53415bcac9bb?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
];

const FALLBACK_BALI_ACTIVITIES = [
  {
    id: "act-bali-nusa-penida",
    title: "Nusa Penida West Island Speedboat Day Tour & Kelingking Cliff",
    price: "₹4,600",
    rating: 4.9,
    badge: "Island Tour",
    tag: "Kelingking Beach",
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-ubud-swing",
    title: "Ubud Jungle Swing & Tegalalang Rice Terraces Experience",
    price: "₹2,800",
    rating: 4.9,
    badge: "Adventure",
    tag: "Ubud Terraces",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-mount-batur-trek",
    title: "Mount Batur Sunrise 4WD Jeep Trek & Natural Hot Spring",
    price: "₹3,900",
    rating: 4.9,
    badge: "Sunrise Safari",
    tag: "Kintamani Volcano",
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&h=800&q=80&rot=0",
    city: "Bali",
  },
  {
    id: "act-bali-tanah-lot-sunset",
    title: "Tanah Lot & Uluwatu Sunset Temple Tour with Kecak Fire Dance",
    price: "₹3,200",
    rating: 4.8,
    badge: "Cultural Sunset",
    tag: "Sea Temple",
    image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-benoa-watersports",
    title: "Tanjung Benoa Watersports: Parasailing, Jet Ski & Banana Boat",
    price: "₹3,500",
    rating: 4.8,
    badge: "Watersports",
    tag: "Nusa Dua Coast",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-ulun-danu-temple",
    title: "Ulun Danu Beratan Lake Temple & Handara Iconic Gate Tour",
    price: "₹3,100",
    rating: 4.9,
    badge: "Highland Lakes",
    tag: "Bedugul",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&h=800&q=80&rot=0",
    city: "Bali",
  },
];

const FALLBACK_SPIRITUAL_PACKAGES = [
  {
    id: "pack-kashi-ayodhya-prayagraj",
    title: "Varanasi & Ayodhya Ram Mandir Yatra",
    days: "5D / 4N",
    price: "₹18,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
    city: "Varanasi",
  },
  {
    id: "pack-haridwar-rishikesh",
    title: "Haridwar Ganga Aarti & Rishikesh Ashram Retreat",
    days: "4D / 3N",
    price: "₹14,200",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
    city: "Rishikesh",
  },
  {
    id: "pack-dwarka-somnath",
    title: "Dwarka Jagat Mandir & Somnath Jyotirlinga Darshan",
    days: "4D / 3N",
    price: "₹15,800",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80",
    city: "Dwarka",
  },
  {
    id: "pack-tirupati-balaji",
    title: "Tirupati Balaji VIP Sheegra Darshan Tour",
    days: "3D / 2N",
    price: "₹11,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
    city: "Tirupati",
  },
  {
    id: "pack-shirdi-shani-shingnapur",
    title: "Shirdi Sai Baba Samadhi & Shani Shingnapur",
    days: "3D / 2N",
    price: "₹9,800",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=800&q=80",
    city: "Shirdi",
  },
  {
    id: "pack-palitana-girnar",
    title: "Palitana Shatrunjaya Tirth & Girnar Jain Pilgrimage",
    days: "4D / 3N",
    price: "₹16,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1699951794769-3999ca3e6f88?auto=format&fit=crop&w=800&q=80",
    city: "Palitana",
  },
];

interface GujjuModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  userTrips: TripItem[];
  isAuthenticated: boolean;
  onSelectCityFilter: (city: string) => void;
  onBookNow: (item: DemoModuleItem) => void;
}

export default function GujjuModuleSections({
  activeTab,
  resolvedPrimary,
  demoItems,
  userTrips,
  isAuthenticated,
  onSelectCityFilter,
  onBookNow,
}: GujjuModuleSectionsProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 580;
  const isNarrow = width < 360;
  const isDesktop = width >= 900;
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { formatPrice } = useLocalization();

  // Filter states
  const [selectedTourCountry, setSelectedTourCountry] = useState("All");

  // Live SQL Server Backend Catalog States (100% Dynamic)
  const [sqlHotels, setSqlHotels] = useState<HotelDetail[]>([]);
  const [sqlTours, setSqlTours] = useState<TourDetail[]>([]);
  const [sqlPackages, setSqlPackages] = useState<PackageDetail[]>([]);
  const [sqlFlights, setSqlFlights] = useState<any[]>([]);
  const [sqlTransfers, setSqlTransfers] = useState<TransferDetail[]>([]);
  const [sqlVisas, setSqlVisas] = useState<VisaDetail[]>([]);
  const [sqlRestaurants, setSqlRestaurants] = useState<RestaurantDetail[]>([]);
  const [sqlBuildPackages, setSqlBuildPackages] = useState<any[]>([]);
  const [sqlCruises, setSqlCruises] = useState<any[]>([]);
  const [sqlDestinations, setSqlDestinations] = useState<DestinationSummary[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getHotels("wanderly"),
      getTours("wanderly"),
      getPackages("wanderly"),
      getFlightOffers("wanderly"),
      getTransfers("wanderly"),
      getVisas("wanderly"),
      getRestaurants("wanderly"),
      getBuildPackages("wanderly"),
      getCruises("wanderly"),
      getDestinations("wanderly"),
    ]).then(([hotels, tours, pkgs, flights, transfers, visas, restaurants, buildPkgs, cruises, dests]) => {
      if (!active) return;
      setSqlHotels(hotels);
      setSqlTours(tours);
      setSqlPackages(pkgs);
      setSqlFlights(flights);
      setSqlTransfers(transfers);
      setSqlVisas(visas);
      setSqlRestaurants(restaurants);
      setSqlBuildPackages(buildPkgs);
      setSqlCruises(cruises);
      setSqlDestinations(dests);
    });
    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // 1) HOTELS MODULE CONTENT (Live from SQL Server)
  // ==========================================
  if (activeTab === "HOTEL") {
    const dubaiStays = sqlHotels
      .filter((h) => (h.City || "").toLowerCase().includes("dubai"))
      .slice(0, 5)
      .map((h) => ({
        id: h.Id,
        title: h.Name,
        subtitle: h.Address || `${h.City}, ${h.Country}`,
        price: formatPrice(Number(h.PriceFrom || 0), h.Currency || "INR"),
        rating: h.Rating || 4.8,
        stars: h.StarRating || "4★",
        image: h.Images?.[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
      }));

    const domesticStays = sqlHotels
      .filter((h) => !(h.City || "").toLowerCase().includes("dubai"))
      .slice(0, 6)
      .map((h) => ({
        id: h.Id,
        title: h.Name,
        subtitle: h.Address || `${h.City}, ${h.Country}`,
        price: formatPrice(Number(h.PriceFrom || 0), h.Currency || "INR"),
        rating: h.Rating || 4.9,
        image: h.Images?.[0] || "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
        city: h.City || h.Country,
      }));

    const cityBuckets = new Map<string, { name: string; count: string; image: string }>();
    for (const h of sqlHotels) {
      if (!h.City) continue;
      if (!cityBuckets.has(h.City)) {
        const count = sqlHotels.filter((x) => x.City === h.City).length;
        cityBuckets.set(h.City, {
          name: h.City,
          count: `${count}+ Curated Stays`,
          image: h.Images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        });
      }
    }
    for (const d of sqlDestinations) {
      if (d.name && !cityBuckets.has(d.name)) {
        cityBuckets.set(d.name, {
          name: d.name,
          count: d.duration || "Featured Destination",
          image: d.imageUrl || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
        });
      }
    }
    const topCities = Array.from(cityBuckets.values()).slice(0, 5);

    return (
      <View style={styles.sectionContainer}>
        {/* Recent Search Card */}
        <Pressable
          onPress={() => onSelectCityFilter("Dubai")}
          style={styles.recentSearchCard}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
            <View style={styles.pinIconBox}>
              <Ionicons name="location" size={16} color="#0284C7" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.boldCityName}>Dubai, United Arab Emirates</Text>
              <Text style={styles.searchDateText}>Pick up where you left off • 2 Guests, 1 Room</Text>
            </View>
          </View>
          <View style={[styles.miniActionBtn, { backgroundColor: resolvedPrimary }]}>
            <Text style={styles.miniActionText}>Search Again →</Text>
          </View>
        </Pressable>

        {/* Promo Brand Banner */}
        <View style={styles.promoBrandBanner}>
          <Text style={styles.promoBadge}>WORRY LESS WITH GUJJUTOURS STAYS</Text>
          <Text style={styles.promoTitle}>
            BOOK NOW, <Text style={{ color: "#FBBF24" }}>PAY LATER</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Handpicked verified hotels with guaranteed early check-in assistance and 100% vegetarian breakfast options worldwide.
          </Text>
        </View>

        {/* Perfect Stays in Dubai City (5 Exact Hotels) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Dubai Exclusive Deals</Text>
          <Pressable onPress={() => onSelectCityFilter("Dubai")}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View all →</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {dubaiStays.map((stay) => {
            const wish = isWishlisted(stay.id);
            return (
              <Pressable
                key={stay.id}
                onPress={() => router.push(buildMobileDetailHref("HOTEL", stay.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(stay.image, "HOTEL") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: stay.id,
                        type: "hotel",
                        title: stay.title,
                        subtitle: stay.subtitle,
                        image: stay.image,
                        price: stay.price,
                        rating: stay.rating,
                        link: `/hotels/${stay.id}`,
                        location: "Dubai",
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{stay.title}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{stay.subtitle}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{stay.price} <Text style={{ fontSize: 10, color: "#64748B", fontWeight: "400" }}>/ night</Text></Text>
                    <Text style={styles.hotelCardRating}>★ {formatRating(stay.rating)}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Top Cities for Hotels */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Top Cities for Hotels</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {topCities.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => onSelectCityFilter(item.name)}
              style={styles.cityCardSmall}
            >
              <Image source={{ uri: getSafeImageUri(item.image, "HOTEL") }} style={styles.cityCardSmallImage} contentFit="cover" />
              <View style={styles.cityCardSmallOverlay}>
                <Text style={styles.cityCardSmallTitle}>{item.name}</Text>
                <Text style={styles.cityCardSmallCount}>{item.count}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Domestic & Island Escapes */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Domestic & Island Escapes</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {domesticStays.map((stay) => {
            const wish = isWishlisted(stay.id);
            return (
              <Pressable
                key={stay.id}
                onPress={() => router.push(buildMobileDetailHref("HOTEL", stay.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(stay.image, "HOTEL") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: stay.id,
                        type: "hotel",
                        title: stay.title,
                        subtitle: stay.subtitle,
                        image: stay.image,
                        price: stay.price,
                        rating: stay.rating,
                        link: `/hotels/${stay.id}`,
                        location: stay.city,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{stay.title}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{stay.subtitle}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{stay.price} <Text style={{ fontSize: 10, color: "#64748B", fontWeight: "400" }}>/ night</Text></Text>
                    <Text style={styles.hotelCardRating}>★ {formatRating(stay.rating)}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 2) TOUR MODULE CONTENT
  // ==========================================
  if (activeTab === "TOUR") {
    const countries = [
      "All",
      ...Array.from(new Set(sqlTours.map((t) => t.Country).filter(Boolean))),
    ];

    const filteredTours =
      selectedTourCountry === "All"
        ? sqlTours
        : sqlTours.filter((t) => (t.Country || "").toLowerCase() === selectedTourCountry.toLowerCase());

    const mapTourCard = (t: TourDetail) => ({
      id: t.Id,
      title: t.Title,
      price: formatPrice(Number(t.Price || 0), t.Currency || "INR"),
      rating: t.Rating || 4.9,
      badge: t.Category || "Featured Tour",
      tag: t.Category || "Sightseeing",
      image: t.Images?.[0] || "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=600&q=80",
      city: t.City,
    });

    const topWorldwideTours = filteredTours.slice(0, 4).map(mapTourCard);

    const dubaiSpotlights = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("dubai"))
      .slice(0, 3)
      .map(mapTourCard);

    const queriedSingapore = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("singapore") || (t.Country || "").toLowerCase().includes("singapore") || (t.Title || "").toLowerCase().includes("singapore"))
      .slice(0, 6)
      .map(mapTourCard);
    const singaporeSpotlights = queriedSingapore.length > 0 ? queriedSingapore : FALLBACK_SINGAPORE_ACTIVITIES;

    const queriedBali = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("bali") || (t.Country || "").toLowerCase().includes("indonesia") || (t.Title || "").toLowerCase().includes("bali") || (t.Title || "").toLowerCase().includes("nusa penida") || (t.Title || "").toLowerCase().includes("ubud") || (t.Title || "").toLowerCase().includes("batur"))
      .slice(0, 6)
      .map(mapTourCard);
    const baliSpotlights = queriedBali.length > 0 ? queriedBali : FALLBACK_BALI_ACTIVITIES;

    return (
      <View style={styles.sectionContainer}>
        {/* Country Filter Chips Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipScroll}>
          {countries.map((c) => (
            <Pressable
              key={c}
              onPress={() => setSelectedTourCountry(c)}
              style={[
                styles.filterChip,
                selectedTourCountry === c && { backgroundColor: resolvedPrimary, borderColor: resolvedPrimary },
              ]}
            >
              <Text style={[styles.filterChipText, selectedTourCountry === c && { color: "#FFFFFF", fontWeight: "800" }]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Signature Worldwide Tours */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Signature Worldwide Tours</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {topWorldwideTours.map((tour) => {
            const wish = isWishlisted(tour.id);
            return (
              <Pressable
                key={tour.id}
                onPress={() => router.push(buildMobileDetailHref("TOUR", tour.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(tour.image, "TOUR") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: tour.id,
                        type: "tour",
                        title: tour.title,
                        subtitle: tour.badge,
                        image: tour.image,
                        price: tour.price,
                        rating: tour.rating,
                        link: `/tours/${tour.id}`,
                        location: tour.city,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{tour.title}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{tour.badge} • {tour.city}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{tour.price}</Text>
                    <Text style={styles.hotelCardRating}>★ {formatRating(tour.rating)}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Things to do in Dubai */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Things to Do in Dubai</Text>
          <Pressable onPress={() => onSelectCityFilter("Dubai")}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
          </Pressable>
        </View>
        <View style={isWide ? styles.grid2Col : { gap: 8 }}>
          {dubaiSpotlights.map((spot) => (
            <Pressable
              key={spot.id}
              onPress={() => router.push(buildMobileDetailHref("TOUR", spot.id) as any)}
              style={[styles.spotlightRow, isWide && { width: "48.8%" }]}
            >
              <Image source={{ uri: getSafeImageUri(spot.image, "TOUR") }} style={styles.spotlightThumb} contentFit="cover" />
              <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View>
                  <Text style={styles.spotlightTag}>{spot.tag}</Text>
                  <Text style={styles.spotlightTitle} numberOfLines={1}>{spot.title}</Text>
                </View>
                <Text style={styles.spotlightPrice}>{spot.price}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Must-Do Activities in Singapore */}
        {singaporeSpotlights.length > 0 && (
          <>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>Must-Do Activities in Singapore</Text>
              <Pressable onPress={() => onSelectCityFilter("Singapore")}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
              </Pressable>
            </View>
            <View style={isWide ? styles.grid2Col : { gap: 8 }}>
              {singaporeSpotlights.map((spot) => (
                <Pressable
                  key={spot.id}
                  onPress={() => router.push(buildMobileDetailHref("TOUR", spot.id) as any)}
                  style={[styles.spotlightRow, isWide && { width: "48.8%" }]}
                >
                  <Image source={{ uri: getSafeImageUri(spot.image, "TOUR") }} style={styles.spotlightThumb} contentFit="cover" />
                  <View style={{ flex: 1, justifyContent: "space-between" }}>
                    <View>
                      <Text style={[styles.spotlightTag, { color: "#16A34A" }]}>{spot.tag}</Text>
                      <Text style={styles.spotlightTitle} numberOfLines={2}>{spot.title}</Text>
                    </View>
                    <Text style={styles.spotlightPrice}>{spot.price}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {/* Island Adventures in Bali */}
        {baliSpotlights.length > 0 && (
          <>
            <View style={[styles.sectionHeaderRow, { marginTop: 16 }]}>
              <Text style={styles.sectionHeaderTitle}>Island Adventures in Bali</Text>
              <Pressable onPress={() => onSelectCityFilter("Bali")}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
              </Pressable>
            </View>
            <View style={isWide ? styles.grid2Col : { gap: 8 }}>
              {baliSpotlights.map((spot) => (
                <Pressable
                  key={spot.id}
                  onPress={() => router.push(buildMobileDetailHref("TOUR", spot.id) as any)}
                  style={[styles.spotlightRow, isWide && { width: "48.8%" }]}
                >
                  <Image source={{ uri: getSafeImageUri(spot.image, "TOUR") }} style={styles.spotlightThumb} contentFit="cover" />
                  <View style={{ flex: 1, justifyContent: "space-between" }}>
                    <View>
                      <Text style={[styles.spotlightTag, { color: "#D97706" }]}>{spot.tag}</Text>
                      <Text style={styles.spotlightTitle} numberOfLines={2}>{spot.title}</Text>
                    </View>
                    <Text style={styles.spotlightPrice}>{spot.price}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </View>
    );
  }

  // ==========================================
  // 3) PACKAGE MODULE CONTENT
  // ==========================================
  if (activeTab === "PACKAGE") {
    const signaturePackages = sqlPackages.slice(0, 6).map((p) => ({
      id: p.Id,
      title: p.Title,
      days: `${p.DurationDays}D / ${p.DurationNights}N`,
      price: formatPrice(Number(p.Price || 0), p.Currency || "INR"),
      rating: p.Rating || 4.9,
      image: p.Images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
      city: p.Destinations?.[0] || "Dubai",
    }));

    const queriedSpiritual = sqlPackages.filter((p) =>
      p.Destinations?.some((d) => /varanasi|ayodhya|haridwar|rishikesh|dwarka|somnath|tirupati|shirdi|palitana|vaishno/i.test(d)) ||
      /varanasi|ayodhya|haridwar|rishikesh|dwarka|somnath|tirupati|shirdi|palitana|vaishno|spiritual|pilgrimage|jyotirlinga|jain/i.test(p.Title)
    ).slice(0, 6).map((p) => ({
      id: p.Id,
      title: p.Title,
      days: `${p.DurationDays}D / ${p.DurationNights}N`,
      price: formatPrice(Number(p.Price || 0), p.Currency || "INR"),
      rating: p.Rating || 4.9,
      image: p.Images?.[0] || "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
      city: p.Destinations?.[0] || "Pilgrimage",
    }));
    const spiritualPackages = queriedSpiritual.length > 0 ? queriedSpiritual : FALLBACK_SPIRITUAL_PACKAGES;

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <Pressable onPress={() => router.push("/packages/pkg-dubai-grand-delight" as any)} style={styles.packageHeroBanner}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80" }}
            style={styles.packageHeroImage}
            contentFit="cover"
          />
          <View style={styles.packageHeroOverlay}>
            <Text style={styles.packageHeroBadge}>EXCLUSIVE DEAL</Text>
            <Text style={styles.packageHeroTitle}>
              Dubai Budget Escape <Text style={{ color: "#FBBF24" }}>3 Nights</Text>
            </Text>
            <Text style={styles.packageHeroSubtitle}>Experience Dubai for less with desert safari, cruise & pure veg meals.</Text>
          </View>
        </Pressable>

        {/* Curated Holiday Packages */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Curated Holiday Packages</Text>
          <Pressable onPress={() => router.push("/packages" as any)}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {signaturePackages.map((pkg) => {
            const wish = isWishlisted(pkg.id);
            return (
              <Pressable
                key={pkg.id}
                onPress={() => router.push(buildMobileDetailHref("PACKAGE", pkg.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(pkg.image, "PACKAGE") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: pkg.id,
                        type: "package",
                        title: pkg.title,
                        subtitle: `${pkg.days} • ${pkg.city}`,
                        image: pkg.image,
                        price: pkg.price,
                        rating: pkg.rating,
                        link: `/packages/${pkg.id}`,
                        location: pkg.city,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{pkg.title}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{pkg.days} • {pkg.city}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{pkg.price}</Text>
                    <Text style={styles.hotelCardRating}>★ {formatRating(pkg.rating)}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {spiritualPackages.length > 0 && (
          <>
            <View style={[styles.sectionHeaderRow, { marginTop: 16 }]}>
              <Text style={styles.sectionHeaderTitle}>Spiritual Escapes at Best Prices</Text>
              <Pressable onPress={() => router.push("/packages" as any)}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
              {spiritualPackages.map((sp) => (
                <Pressable
                  key={sp.id}
                  onPress={() => router.push(buildMobileDetailHref("PACKAGE", sp.id) as any)}
                  style={styles.hotelCard}
                >
                  <View style={styles.imageRelWrapper}>
                    <Image source={{ uri: getSafeImageUri(sp.image, "PACKAGE") }} style={styles.hotelCardImage} contentFit="cover" />
                  </View>
                  <View style={styles.hotelCardBody}>
                    <Text style={styles.hotelCardTitle} numberOfLines={2}>{sp.title}</Text>
                    <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{sp.days} • {sp.city}</Text>
                    <View style={styles.hotelCardFooter}>
                      <Text style={styles.hotelCardPrice}>{sp.price}</Text>
                      <Text style={styles.hotelCardRating}>★ {formatRating(sp.rating)}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
      </View>
    );
  }

  // ==========================================
  // 4) FLIGHT MODULE CONTENT
  // ==========================================
  if (activeTab === "FLIGHT") {
    const popularRoutes = sqlFlights.slice(0, 10).map((f) => ({
      id: f.Id || f.id,
      from: f.OriginCity || f.originCity,
      to: f.DestinationCity || f.destinationCity,
      time: `${f.Stops || "Non-stop"} • ${f.Duration || ""}`,
      price: formatPrice(Number(f.Price || 0), f.Currency || "INR"),
      airline: f.Airline || f.airline || "Airline",
      image: f.AirlineLogo || f.Image || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    }));

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <View style={[styles.promoBrandBanner, { backgroundColor: "#0C4A6E" }]}>
          <Text style={styles.promoBadge}>OFFICIAL WHOLESALE AIRFARES</Text>
          <Text style={styles.promoTitle}>
            Fly Worldwide <Text style={{ color: "#38BDF8" }}>with GujjuTours</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Instant PNR booking, zero hidden fees, special group fares, and guaranteed Hindu Vegetarian / Jain meal pre-booking on all international carriers.
          </Text>
          <Pressable
            onPress={() => router.push("/flights/enquiry" as any)}
            style={[styles.bannerCtaBtn, { backgroundColor: "#38BDF8", marginTop: 10 }]}
          >
            <Text style={[styles.bannerCtaText, { color: "#0F172A" }]}>REQUEST WHOLESALE FARE →</Text>
          </Pressable>
        </View>

        {/* Popular Routes */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Popular Non-Stop Flight Routes</Text>
        </View>
        <View style={isWide ? styles.grid2Col : { gap: 10 }}>
          {popularRoutes.map((rt, idx) => (
            <Pressable
              key={idx}
              onPress={() => router.push("/flights/enquiry" as any)}
              style={[styles.flightRouteCard, isWide && { width: "48.8%" }]}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text style={styles.flightCity}>{rt.from}</Text>
                  <Ionicons name="arrow-forward" size={14} color="#0284C7" />
                  <Text style={styles.flightCity}>{rt.to}</Text>
                </View>
                <Text style={styles.flightMeta}>{rt.time} • {rt.airline}</Text>
                <Text style={styles.flightPrice}>{rt.price}</Text>
              </View>
              <Image source={{ uri: getSafeImageUri(rt.image, "FLIGHT") }} style={styles.flightThumb} contentFit="cover" />
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  // ==========================================
  // 5) TRANSFER MODULE CONTENT
  // ==========================================
  if (activeTab === "TRANSFER") {
    const airportTransfers = sqlTransfers
      .filter((t) => {
        const price = Number(t.Price ?? t.price ?? 0);
        const vPrice = Number(t.VehicleTypes?.[0]?.Price ?? t.vehicleTypes?.[0]?.price ?? 0);
        if (price <= 0 && vPrice <= 0) return false;
        const id = (t.Id || t.id || "").toLowerCase().trim();
        if (
          id === "trf-mumbai-airport-city" ||
          id === "trf-jaipur-airport-heritage" ||
          id === "trf-delhi-airport-agra" ||
          id === "trf-bali-airport-seminyak" ||
          id === "trf-bangkok-airport-sukhumvit" ||
          id === "trf-singapore-airport-marina" ||
          id === "trf-tokyo-airport-shinjuku" ||
          id === "trf-phuket-airport-patong" ||
          id === "trf-danang-airport-hoian"
        ) return false;
        const title = (t.Title || t.title || "").toLowerCase();
        if (
          title.includes("taj mahal express") ||
          title.includes("heritage hotels") ||
          title.includes("south mumbai / suburbs")
        ) return false;
        return (t.TransferType || t.Type || "AIRPORT").toUpperCase() === "AIRPORT";
      })
      .slice(0, 4)
      .map((t) => {
        const baseVeh = t.VehicleTypes?.[0];
        const rawPrice = Number(t.Price ?? t.price ?? baseVeh?.Price ?? 0);
        const finalPrice = rawPrice > 0 ? rawPrice : 1800;
        return {
          id: String(t.Id || t.id || ""),
          name: String(t.Title || t.title || "Private Transfer"),
          vehicle: String(baseVeh?.VehicleModel || t.Route || "Private Chauffeur Vehicle"),
          price: formatPrice(finalPrice, baseVeh?.Currency || "INR"),
          image: String(t.Images?.[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"),
          city: String(t.City || t.city || ""),
        };
      });

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <View style={[styles.promoBrandBanner, { backgroundColor: "#1C1917" }]}>
          <Text style={styles.promoBadge}>PRIVATE CHAUFFEURS & AIRPORT CARS</Text>
          <Text style={styles.promoTitle}>
            Airport & Intercity <Text style={{ color: "#F59E0B" }}>Transfers</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Arrive relaxed. Courteous English and Hindi speaking drivers, sanitized luxury AC vehicles, and complimentary flight delay tracking.
          </Text>
        </View>

        {/* Airport Transfers Grid */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Most Booked Airport Transfers</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {airportTransfers.map((trf) => {
            const wish = isWishlisted(trf.id);
            return (
              <Pressable
                key={trf.id}
                onPress={() => router.push(buildMobileDetailHref("TRANSFER", trf.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(trf.image, "TRANSFER") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: trf.id,
                        type: "transfer",
                        title: trf.name,
                        subtitle: trf.vehicle,
                        image: trf.image,
                        price: trf.price,
                        link: `/transfers/${trf.id}`,
                        location: trf.city,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{trf.name}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{trf.vehicle}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{trf.price}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: "#2563EB" }}>Book →</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 6) VISA MODULE CONTENT
  // ==========================================
  if (activeTab === "VISA") {
    const visaCountries = sqlVisas.slice(0, 5).map((v) => {
      const baseType = v.VisaTypes?.[0];
      return {
        id: v.Id,
        name: v.Title,
        time: baseType?.ProcessingTime || "2 to 4 Working Days",
        price: formatPrice(Number(baseType?.Fees || 2900), baseType?.Currency || "INR"),
        badge: `${v.SuccessRate || 99}% Approval`,
        image: v.HeroImage || "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=600&q=80",
        city: v.Country,
      };
    });

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <View style={[styles.promoBrandBanner, { backgroundColor: "#1E1B4B" }]}>
          <Text style={styles.promoBadge}>99.4% VISA APPROVAL RATE</Text>
          <Text style={styles.promoTitle}>
            Fast, Paperless <Text style={{ color: "#A5B4FC" }}>Tourist Visas</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            No embassy visits or tedious physical queues. Submit your documents conveniently over WhatsApp, receive expert pre-screening, and download verified e-visas fast.
          </Text>
        </View>

        {/* Visas Grid */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Most Popular Tourist Visas</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {visaCountries.map((visa) => {
            const wish = isWishlisted(visa.id);
            return (
              <Pressable
                key={visa.id}
                onPress={() => router.push(buildMobileDetailHref("VISA", visa.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(visa.image, "VISA") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: visa.id,
                        type: "visa",
                        title: visa.name,
                        subtitle: visa.time,
                        image: visa.image,
                        price: visa.price,
                        link: `/visas/${visa.id}`,
                        location: visa.city,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{visa.name}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>⏱️ {visa.time}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{visa.price}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: "#2563EB" }}>Apply →</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 7) RESTAURANTS
  // ==========================================
  if (activeTab === "RESTAURANT") {
    const dubaiRestaurants = (sqlRestaurants.length > 0 ? sqlRestaurants : []).map((r) => ({
      id: r.Id,
      name: r.Name,
      cuisine: r.Cuisine || "Vegetarian",
      rating: r.Rating || 4.8,
      area: `${r.City}, ${r.Country}`,
      price: r.PriceLevel || "Pure Veg Dining",
      image: r.Images?.[0] || "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80",
      tag: r.Features?.[0] || "Pure Veg",
    }));

    return (
      <View style={styles.sectionContainer}>
        <View style={[styles.promoBrandBanner, { backgroundColor: "#451A03" }]}>
          <Text style={styles.promoBadge}>100% PURE VEG & JAIN GUARANTEE</Text>
          <Text style={styles.promoTitle}>
            Delicious Home Flavors <Text style={{ color: "#FBBF24" }}>Worldwide</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Relish unlimited Gujarati Thalis, Kathiyawadi feasts, and pure Jain Satvik food at top global destinations.
          </Text>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Top Pure Veg & Jain Restaurants</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {dubaiRestaurants.map((rest) => {
            const wish = isWishlisted(rest.id);
            return (
              <Pressable
                key={rest.id}
                onPress={() => router.push(buildMobileDetailHref("RESTAURANT", rest.id) as any)}
                style={styles.capsuleCard}
              >
                <Image source={{ uri: getSafeImageUri(rest.image, "RESTAURANT") }} style={styles.capsuleImage} contentFit="cover" />
                <Pressable
                  style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleItemWishlist({
                      id: rest.id,
                      type: "restaurant",
                      title: rest.name,
                      subtitle: rest.area,
                      image: rest.image,
                      price: rest.price,
                      link: `/restaurants/${rest.id}`,
                      location: rest.area,
                    });
                  }}
                >
                  <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                </Pressable>
                <View style={styles.capsuleOverlay}>
                  <Text style={[styles.capsuleSubtitle, { color: "#FBBF24" }]}>{rest.tag}</Text>
                  <Text style={styles.capsuleTitle}>{rest.name}</Text>
                  <Text style={[styles.capsuleSubtitle, { color: "#FDE68A", fontWeight: "800" }]}>{rest.price}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 8) BUILDPACKAGE / MICE MODULE CONTENT
  // ==========================================
  if (activeTab === "BUILDPACKAGE") {
    const packageCombos = sqlBuildPackages.slice(0, 4).map((p) => ({
      id: p.Id || p.id,
      title: p.Title || p.title,
      desc: p.Subtitle || p.subtitle || `${p.IncludedHotel} + ${p.IncludedFlight}`,
      price: formatPrice(Number(p.FinalPrice ?? p.finalPrice ?? 0), p.Currency || "INR"),
      image: p.Images?.[0] || p.images?.[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
    }));

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <View style={[styles.promoBrandBanner, { backgroundColor: "#312E81" }]}>
          <Text style={styles.promoBadge}>TAILOR-MADE CUSTOM HOLIDAYS</Text>
          <Text style={styles.promoTitle}>
            Build Your Dream Holiday <Text style={{ color: "#C084FC" }}>in 4 Easy Steps</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Combine luxury hotels, return flights, private chauffeurs, signature sightseeing, and pure veg meal plans with bundle savings.
          </Text>
          <Pressable
            onPress={() => router.push("/build-package" as any)}
            style={[styles.bannerCtaBtn, { backgroundColor: "#C084FC", marginTop: 10 }]}
          >
            <Text style={[styles.bannerCtaText, { color: "#0F172A" }]}>+ START CUSTOM BUILDER</Text>
          </Pressable>
        </View>

        {/* Combos */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Trending Custom Package Blueprints</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {packageCombos.map((combo, idx) => (
            <Pressable
              key={idx}
              onPress={() => router.push("/build-package" as any)}
              style={styles.capsuleCard}
            >
              <Image source={{ uri: getSafeImageUri(combo.image, "BUILDPACKAGE") }} style={styles.capsuleImage} contentFit="cover" />
              <View style={styles.capsuleOverlay}>
                <Text style={styles.capsuleTitle}>{combo.title}</Text>
                <Text style={styles.capsuleSubtitle}>{combo.desc}</Text>
                <Text style={[styles.capsuleSubtitle, { color: "#FDE68A", fontWeight: "800", marginTop: 2 }]}>{combo.price}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 9) CRUISES MODULE CONTENT
  // ==========================================
  if (activeTab === "CRUISE") {
    const cruiseItems = sqlCruises.slice(0, 6).map((c) => ({
      id: c.Id || c.id,
      title: c.Title || c.title,
      subtitle: c.Subtitle || c.subtitle || c.CruiseLine || "Ocean Cruise",
      nights: (c.DurationNights ?? c.durationNights) === 0 ? "Day Cruise" : `${c.DurationNights ?? c.durationNights ?? 4} Nights`,
      price: formatPrice(Number(c.Price ?? c.price ?? 0), c.Currency || "INR"),
      badge: c.Badge || c.badge || "Luxury Sailing",
      rating: c.Rating || c.rating || 4.9,
      image: c.Images?.[0] || c.images?.[0] || "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80",
    }));

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <View style={[styles.promoBrandBanner, { backgroundColor: "#0C4A6E" }]}>
          <Text style={styles.promoBadge}>🚢 OCEAN LINER VACATIONS</Text>
          <Text style={styles.promoTitle}>
            Curated Cruise Sailings <Text style={{ color: "#38BDF8" }}>& Ocean Escapes</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            All-inclusive gourmet buffet with Pure Veg Jain options, theater shows, casino lounge, and island shore excursions.
          </Text>
          <Pressable
            onPress={() => router.push("/cruises" as any)}
            style={[styles.bannerCtaBtn, { backgroundColor: "#38BDF8", marginTop: 10 }]}
          >
            <Text style={[styles.bannerCtaText, { color: "#0F172A" }]}>EXPLORE ALL CRUISES →</Text>
          </Pressable>
        </View>

        {/* Featured Cruise Cards */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Signature Cruise Voyages</Text>
          <Pressable onPress={() => router.push("/cruises" as any)}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View all →</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {cruiseItems.map((cr) => {
            const wish = isWishlisted(cr.id);
            return (
              <Pressable
                key={cr.id}
                onPress={() => router.push(buildMobileDetailHref("CRUISE", cr.id) as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: getSafeImageUri(cr.image, "CRUISE") }} style={styles.hotelCardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.cardHeartBtn, wish && styles.cardHeartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: cr.id,
                        type: "cruise",
                        title: cr.title,
                        subtitle: cr.subtitle,
                        image: cr.image,
                        price: cr.price,
                        rating: cr.rating,
                        link: `/cruises/${cr.id}`,
                        location: "Cruise",
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={16} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>
                <View style={styles.hotelCardBody}>
                  <Text style={styles.hotelCardTitle} numberOfLines={1}>{cr.title}</Text>
                  <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{cr.subtitle} • {cr.nights}</Text>
                  <View style={styles.hotelCardFooter}>
                    <Text style={styles.hotelCardPrice}>{cr.price} <Text style={{ fontSize: 10, color: "#64748B", fontWeight: "400" }}>/ guest</Text></Text>
                    <Text style={styles.hotelCardRating}>★ {formatRating(cr.rating)}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 16,
    maxWidth: 1180,
    width: "100%",
    alignSelf: "center",
  },
  grid2Col: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  recentSearchCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  pinIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  boldCityName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  searchDateText: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 1,
  },
  miniActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  miniActionText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  promoBrandBanner: {
    backgroundColor: "#0F172A",
    borderRadius: 20,
    padding: 16,
  },
  promoBadge: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FBBF24",
    letterSpacing: 0.8,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 4,
  },
  promoSubtitle: {
    fontSize: 12,
    color: "#CBD5E1",
    marginTop: 4,
    lineHeight: 17,
  },
  bannerCtaBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  bannerCtaText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  hScrollRow: {
    gap: 12,
    paddingVertical: 4,
  },
  hotelCard: {
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  imageRelWrapper: {
    width: "100%",
    height: 120,
    position: "relative",
  },
  hotelCardImage: {
    width: "100%",
    height: "100%",
  },
  cardHeartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardHeartBtnActive: {
    backgroundColor: "#FFFFFF",
  },
  hotelCardBody: {
    padding: 10,
  },
  hotelCardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  hotelCardSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  hotelCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  hotelCardPrice: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
  },
  hotelCardRating: {
    fontSize: 11,
    fontWeight: "800",
    color: "#D97706",
  },
  cityCardSmall: {
    width: 130,
    height: 80,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },
  cityCardSmallImage: {
    width: "100%",
    height: "100%",
  },
  cityCardSmallOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    padding: 8,
    justifyContent: "flex-end",
  },
  cityCardSmallTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  cityCardSmallCount: {
    color: "#F1F5F9",
    fontSize: 9,
    fontWeight: "600",
  },
  filterChipScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  spotlightRow: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  spotlightThumb: {
    width: 80,
    height: 60,
    borderRadius: 10,
  },
  spotlightTag: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0284C7",
    textTransform: "uppercase",
  },
  spotlightTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 2,
  },
  spotlightPrice: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
  },
  packageHeroBanner: {
    height: 150,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
  },
  packageHeroImage: {
    width: "100%",
    height: "100%",
  },
  packageHeroOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    padding: 16,
    justifyContent: "center",
  },
  packageHeroBadge: {
    fontSize: 10,
    fontWeight: "900",
    color: "#FBBF24",
    letterSpacing: 1,
  },
  packageHeroTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 4,
  },
  packageHeroSubtitle: {
    fontSize: 12,
    color: "#E2E8F0",
    marginTop: 4,
    maxWidth: 280,
  },
  capsuleCard: {
    width: 170,
    height: 110,
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
  },
  capsuleImage: {
    width: "100%",
    height: "100%",
  },
  capsuleOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    padding: 10,
    justifyContent: "flex-end",
  },
  capsuleTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  capsuleSubtitle: {
    fontSize: 10,
    color: "#CBD5E1",
    marginTop: 2,
  },
  flightRouteCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  flightCity: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  flightMeta: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },
  flightPrice: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0284C7",
    marginTop: 4,
  },
  flightThumb: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
});
