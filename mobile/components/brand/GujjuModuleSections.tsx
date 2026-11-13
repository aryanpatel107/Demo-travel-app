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
                onPress={() => router.push(`/hotels/${stay.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: stay.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                    <Text style={styles.hotelCardRating}>★ {stay.rating}</Text>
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
              <Image source={{ uri: item.image }} style={styles.cityCardSmallImage} contentFit="cover" />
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
                onPress={() => router.push(`/hotels/${stay.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: stay.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                    <Text style={styles.hotelCardRating}>★ {stay.rating}</Text>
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

    const singaporeSpotlights = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("singapore") || (t.Country || "").toLowerCase().includes("singapore"))
      .slice(0, 3)
      .map(mapTourCard);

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
                onPress={() => router.push(`/tours/${tour.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: tour.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                    <Text style={styles.hotelCardRating}>★ {tour.rating}</Text>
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
              onPress={() => router.push(`/tours/${spot.id}` as any)}
              style={[styles.spotlightRow, isWide && { width: "48.8%" }]}
            >
              <Image source={{ uri: spot.image }} style={styles.spotlightThumb} contentFit="cover" />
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
              onPress={() => router.push(`/tours/${spot.id}` as any)}
              style={[styles.spotlightRow, isWide && { width: "48.8%" }]}
            >
              <Image source={{ uri: spot.image }} style={styles.spotlightThumb} contentFit="cover" />
              <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View>
                  <Text style={[styles.spotlightTag, { color: "#16A34A" }]}>{spot.tag}</Text>
                  <Text style={styles.spotlightTitle} numberOfLines={1}>{spot.title}</Text>
                </View>
                <Text style={styles.spotlightPrice}>{spot.price}</Text>
              </View>
            </Pressable>
          ))}
        </View>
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
                onPress={() => router.push(`/packages/${pkg.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: pkg.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                    <Text style={styles.hotelCardRating}>★ {pkg.rating}</Text>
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
  // 4) FLIGHT MODULE CONTENT
  // ==========================================
  if (activeTab === "FLIGHT") {
    const popularRoutes = sqlFlights.slice(0, 6).map((f) => ({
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
              <Image source={{ uri: rt.image }} style={styles.flightThumb} contentFit="cover" />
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
    const airportTransfers = sqlTransfers.slice(0, 4).map((t) => {
      const baseVeh = t.VehicleTypes?.[0];
      return {
        id: t.Id,
        name: t.Title,
        vehicle: baseVeh?.VehicleModel || t.Route || "Private Chauffeur Vehicle",
        price: formatPrice(Number(baseVeh?.Price || 1800), baseVeh?.Currency || "INR"),
        image: t.Images?.[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80",
        city: t.City,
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
                onPress={() => router.push(`/transfers/${trf.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: trf.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                onPress={() => router.push(`/visas/${visa.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: visa.image }} style={styles.hotelCardImage} contentFit="cover" />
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
    const dubaiRestaurants = sqlRestaurants.slice(0, 5).map((r) => ({
      id: r.Id,
      name: r.Name,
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
                onPress={() => router.push(`/restaurants/${rest.id}` as any)}
                style={styles.capsuleCard}
              >
                <Image source={{ uri: rest.image }} style={styles.capsuleImage} contentFit="cover" />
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
              <Image source={{ uri: combo.image }} style={styles.capsuleImage} contentFit="cover" />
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
      nights: `${c.DurationNights ?? c.durationNights ?? 4} Nights`,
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
                onPress={() => router.push(`/cruises/${cr.id}` as any)}
                style={styles.hotelCard}
              >
                <View style={styles.imageRelWrapper}>
                  <Image source={{ uri: cr.image }} style={styles.hotelCardImage} contentFit="cover" />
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
                    <Text style={styles.hotelCardRating}>★ {cr.rating}</Text>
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
