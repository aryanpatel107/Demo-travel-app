import { buildMobileDetailHref } from "@/lib/navigation";
import React, { useEffect, useState, useMemo } from "react";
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
import type {
  CarRentalDetail,
  HotelDetail,
  PackageDetail,
  TourDetail,
  TransferDetail,
} from "@/data/detailedModuleData";
import {
  getCarRentals,
  getDestinations,
  getHotels,
  getPackages,
  getTours,
  getTransfers,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocalization } from "@/contexts/LocalizationContext";

interface TripGoModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  onSelectCityFilter: (city: string) => void;
  onBookNow: (item: DemoModuleItem) => void;
}

const COUNTRY_FILTERS = [
  { id: "all", name: "All" },
  { id: "malaysia", name: "Malaysia" },
  { id: "thailand", name: "Thailand" },
  { id: "indonesia", name: "Indonesia" },
  { id: "singapore", name: "Singapore" },
  { id: "uae", name: "United Arab Emirates" },
  { id: "australia", name: "Australia" },
];

export default function TripGoModuleSections({
  activeTab,
  resolvedPrimary,
  onSelectCityFilter,
  onBookNow,
}: TripGoModuleSectionsProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isTablet = width >= 580;
  const isNarrow = width < 360;
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { formatPrice } = useLocalization();

  const [selectedCountry, setSelectedCountry] = useState<string>("all");

  // Live SQL Server Inventory (100% Dynamic)
  const [sqlDestinations, setSqlDestinations] = useState<DestinationSummary[]>([]);
  const [sqlTours, setSqlTours] = useState<TourDetail[]>([]);
  const [sqlCars, setSqlCars] = useState<CarRentalDetail[]>([]);
  const [sqlTransfers, setSqlTransfers] = useState<TransferDetail[]>([]);
  const [sqlHotels, setSqlHotels] = useState<HotelDetail[]>([]);
  const [sqlPackages, setSqlPackages] = useState<PackageDetail[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDestinations("travelpro"),
      getTours("travelpro"),
      getCarRentals("travelpro"),
      getTransfers("travelpro"),
      getHotels("travelpro"),
      getPackages("travelpro"),
    ]).then(([dests, tours, cars, transfers, hotels, pkgs]) => {
      if (!active) return;
      setSqlDestinations(dests);
      setSqlTours(tours);
      setSqlCars(cars);
      setSqlTransfers(transfers);
      setSqlHotels(hotels);
      setSqlPackages(pkgs);
    });
    return () => {
      active = false;
    };
  }, []);

  const normalizedTab = useMemo(() => {
    const t = (activeTab || "TOUR").toUpperCase();
    if (t.includes("CAR")) return "CARRENTAL";
    if (t.includes("TRANS")) return "TRANSFER";
    if (t.includes("HOTEL")) return "HOTEL";
    if (t.includes("PACK") || t.includes("HOLI")) return "PACKAGE";
    return "TOUR";
  }, [activeTab]);

  const liveCities = useMemo(() => {
    return sqlDestinations.map((d) => ({
      id: d.id,
      name: d.name,
      country: d.country,
      weather: `${(24 + (d.name.length % 5)).toFixed(1)} ${(30 + (d.name.length % 4)).toFixed(1)}°`,
      image: d.imageUrl || "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80",
    }));
  }, [sqlDestinations]);

  const liveActivities = useMemo(() => {
    return sqlTours.map((t) => ({
      id: t.Id,
      title: t.Title,
      city: t.City,
      category: t.Category || "Tour",
      tag: t.Category || "Featured",
      image: t.Images?.[0] || "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&q=80",
      originalPrice: Math.round(Number(t.Price || 0) * 1.15),
      price: Number(t.Price || 0),
      discountPercent: 13,
      route: buildMobileDetailHref("TOUR", t.Id),
    }));
  }, [sqlTours]);

  const liveCars = useMemo(() => {
    return sqlCars.map((c) => ({
      id: c.Id,
      title: c.Title,
      category: c.Category || "Compact",
      price: formatPrice(Number(c.PricePerDay || 0), c.Currency || "USD"),
      unit: "Day",
      image: c.Images?.[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
      seats: `${c.Seats || 4} Seater`,
      transmission: c.Transmission || "Automatic",
      engine: c.FuelType || "Petrol",
      luggage: `${(c.LargeBags || 2) + (c.SmallBags || 1)} Bags`,
      location: c.Location || `${c.City}, ${c.Country}`,
      badge: c.Badge || "Instant Confirmation",
    }));
  }, [sqlCars, formatPrice]);

  const liveTransfers = useMemo(() => {
    return sqlTransfers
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
        return true;
      })
      .map((t) => {
        const v = t.VehicleTypes?.[0];
        const rawPrice = Number(t.Price ?? t.price ?? v?.Price ?? 0);
        const finalPrice = rawPrice > 0 ? rawPrice : 25;
        return {
          id: String(t.Id || t.id || ""),
          title: String(t.Title || t.title || "Private Transfer"),
          category: v?.Category || "Private Transfer",
          price: formatPrice(finalPrice, v?.Currency || "USD"),
          unit: "Trip",
          image: t.Images?.[0] || v?.ImageUrl || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80",
          seats: `${v?.MaxPax || 4} Passengers`,
          luggage: `${v?.MaxBags || 4} Luggage`,
          location: t.Route || `${t.City}, ${t.Country}`,
          badge: "VIP Meet & Greet",
        };
      });
  }, [sqlTransfers, formatPrice]);

  const liveHotels = useMemo(() => {
    return sqlHotels.map((h) => ({
      id: h.Id,
      title: h.Name,
      location: h.Address || `${h.City}, ${h.Country}`,
      city: h.City,
      price: formatPrice(Number(h.PriceFrom || 0), h.Currency || "USD"),
      unit: "Night",
      image: h.Images?.[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      rating: h.Rating || 4.9,
      badge: h.Badge || "Verified Resort",
      features: (h.Amenities || []).slice(0, 4),
    }));
  }, [sqlHotels, formatPrice]);

  const liveHolidays = useMemo(() => {
    return sqlPackages.map((p) => ({
      id: p.Id,
      title: p.Title,
      duration: `${p.DurationDays} Days / ${p.DurationNights} Nights`,
      location: p.Destinations?.join(", ") || p.Subtitle,
      price: formatPrice(Number(p.Price || 0), p.Currency || "USD"),
      image: p.Images?.[0] || "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
      badge: p.Badge || "Holiday Deal",
      highlights: (p.Inclusions || []).slice(0, 4),
    }));
  }, [sqlPackages, formatPrice]);

  const filteredCities = useMemo(() => {
    if (selectedCountry === "all") return liveCities;
    return liveCities.filter((c) => {
      if (selectedCountry === "malaysia") return c.country.toLowerCase() === "malaysia";
      if (selectedCountry === "thailand") return c.country.toLowerCase() === "thailand";
      if (selectedCountry === "indonesia") return c.country.toLowerCase() === "indonesia";
      if (selectedCountry === "singapore") return c.country.toLowerCase() === "singapore";
      if (selectedCountry === "uae") return c.country.toLowerCase().includes("emirates");
      if (selectedCountry === "australia") return c.country.toLowerCase() === "australia";
      return true;
    });
  }, [selectedCountry, liveCities]);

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

          <View style={[styles.activityGrid, isTablet && styles.activityGridTablet]}>
            {liveActivities.map((activity) => {
              const wishlisted = isWishlisted(activity.id);

              return (
                <View
                  key={activity.id}
                  style={[
                    styles.activityCard,
                    isTablet && { width: width >= 900 ? "31.5%" : "48.5%" },
                    isNarrow && styles.activityCardNarrow,
                  ]}
                >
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
                        if (!user) {
                          router.push("/login" as never);
                          return;
                        }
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
                        if (!user) {
                          router.push("/login" as never);
                          return;
                        }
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
                        router.push(activity.route as never);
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

          <View style={[styles.vehicleGrid, isTablet && styles.activityGridTablet]}>
            {liveCars.map((car) => (
              <View
                key={car.id}
                style={[
                  styles.vehicleCard,
                  isTablet && { width: width >= 900 ? "31.5%" : "48.5%" },
                  isNarrow && styles.activityCardNarrow,
                ]}
              >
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
                      onPress={() => {
                        if (!user) {
                          router.push("/login" as never);
                          return;
                        }
                        router.push(buildMobileDetailHref("CARRENTAL", car.id) as never);
                      }}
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

          <View style={[styles.vehicleGrid, isTablet && styles.activityGridTablet]}>
            {liveTransfers.map((tf) => (
              <View
                key={tf.id}
                style={[
                  styles.vehicleCard,
                  isTablet && { width: width >= 900 ? "31.5%" : "48.5%" },
                  isNarrow && styles.activityCardNarrow,
                ]}
              >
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
                      onPress={() => {
                        if (!user) {
                          router.push("/login" as never);
                          return;
                        }
                        router.push(buildMobileDetailHref("TRANSFER", tf.id || "") as never);
                      }}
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

      {/* HOTELS MODULE */}
      {normalizedTab === "HOTEL" && (
        <View style={styles.moduleBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.subBadge}>LUXURY RESORTS & BOUTIQUE STAYS</Text>
            <Text style={styles.sectionTitle}>Find your Perfect Stay</Text>
            <Text style={styles.sectionSubtitle}>
              Curated beachfront resorts in Langkawi, skyline suites in Kuala Lumpur & rooftop retreats
            </Text>
          </View>

          <View style={[styles.activityGrid, isTablet && styles.activityGridTablet]}>
            {liveHotels.map((hotel) => (
              <View
                key={hotel.id}
                style={[
                  styles.activityCard,
                  isTablet && { width: width >= 900 ? "31.5%" : "48.5%" },
                  isNarrow && styles.activityCardNarrow,
                ]}
              >
                <Pressable
                  style={styles.activityImageWrapper}
                  onPress={() => router.push(buildMobileDetailHref("HOTEL", hotel.id) as never)}
                >
                  <Image
                    source={{ uri: hotel.image }}
                    style={styles.activityImage}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={styles.hotelBadge}>
                    <Text style={styles.hotelBadgeText}>{hotel.badge}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Text style={styles.ratingBadgeText}>★ {hotel.rating}</Text>
                  </View>
                </Pressable>

                <View style={styles.activityInfo}>
                  <Text style={styles.activityName} numberOfLines={1}>
                    {hotel.title}
                  </Text>
                  <Text style={styles.locationText} numberOfLines={1}>
                    📍 {hotel.location}
                  </Text>

                  <View style={styles.hotelFeaturesRow}>
                    {hotel.features.slice(0, 2).map((f, i) => (
                      <View key={i} style={styles.hotelFeaturePill}>
                        <Text style={styles.hotelFeatureText}>✓ {f}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.priceRowVehicle}>
                    <View>
                      <Text style={styles.finalPrice}>{hotel.price}</Text>
                      <Text style={styles.unitVehicle}>/ {hotel.unit}</Text>
                    </View>

                    <Pressable
                      style={styles.bookBtnVehicle}
                      onPress={() => {
                        if (!user) {
                          router.push("/login" as never);
                          return;
                        }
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
                        router.push(buildMobileDetailHref("HOTEL", hotel.id) as never);
                      }}
                    >
                      <Text style={styles.bookBtnVehicleText}>Book Room</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* HOLIDAYS MODULE */}
      {normalizedTab === "PACKAGE" && (
        <View style={styles.moduleBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.subBadge}>CURATED VACATION PACKAGES</Text>
            <Text style={styles.sectionTitle}>Malaysia Holiday Packages</Text>
            <Text style={styles.sectionSubtitle}>
              Handcrafted multi-day itineraries with luxury resort stays, daily guided tours and private transfers
            </Text>
          </View>

          <View style={[styles.activityGrid, isTablet && styles.activityGridTablet]}>
            {liveHolidays.map((pkg) => (
              <View
                key={pkg.id}
                style={[
                  styles.activityCard,
                  isTablet && { width: width >= 900 ? "31.5%" : "48.5%" },
                  isNarrow && styles.activityCardNarrow,
                ]}
              >
                <Pressable
                  style={styles.activityImageWrapper}
                  onPress={() => router.push(buildMobileDetailHref("PACKAGE", pkg.id) as never)}
                >
                  <Image
                    source={{ uri: pkg.image }}
                    style={styles.activityImage}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={styles.pkgBadge}>
                    <Text style={styles.pkgBadgeText}>{pkg.badge}</Text>
                  </View>
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationBadgeText}>⏳ {pkg.duration}</Text>
                  </View>
                </Pressable>

                <View style={styles.activityInfo}>
                  <Text style={styles.activityName} numberOfLines={2}>
                    {pkg.title}
                  </Text>
                  <Text style={styles.locationText} numberOfLines={1}>
                    📍 {pkg.location}
                  </Text>

                  <View style={styles.pkgHighlightsList}>
                    {pkg.highlights.slice(0, 2).map((h, i) => (
                      <Text key={i} style={styles.pkgHighlightText} numberOfLines={1}>
                        ✓ {h}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.priceRowVehicle}>
                    <View>
                      <Text style={styles.fromLabel}>From</Text>
                      <Text style={styles.finalPrice}>{pkg.price}</Text>
                    </View>

                    <Pressable
                      style={styles.bookBtnVehicle}
                      onPress={() => router.push(buildMobileDetailHref("PACKAGE", pkg.id) as never)}
                    >
                      <Text style={styles.bookBtnVehicleText}>View Itinerary</Text>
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
  activityGridTablet: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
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
  activityCardNarrow: {
    padding: 8,
    borderRadius: 14,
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
  vehicleCardNarrow: {
    padding: 8,
    borderRadius: 14,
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
  locationText: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  hotelBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#059669",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  hotelBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  ratingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingBadgeText: {
    color: "#D97706",
    fontSize: 10,
    fontWeight: "800",
  },
  hotelFeaturesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 6,
  },
  hotelFeaturePill: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  hotelFeatureText: {
    fontSize: 9,
    color: "#475569",
    fontWeight: "600",
  },
  pkgBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FF932C",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  pkgBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  durationBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  durationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  pkgHighlightsList: {
    gap: 3,
    marginTop: 6,
  },
  pkgHighlightText: {
    fontSize: 10,
    color: "#475569",
  },
});
