import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getCarRentals } from "@/lib/moduleDataService";
import type { CarRentalDetail } from "@/data/detailedModuleData";
import { useResponsive } from "@/hooks/useResponsive";
import Footer from "@/components/Footer";

export default function MobileCarRentalListingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ destination?: string; search?: string }>();
  const insets = useSafeAreaInsets();
  const { gridColumns, cardWidth, gridGap, gridPadding, cardImageHeight, containerMaxWidth } = useResponsive();
  const { primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [cars, setCars] = useState<CarRentalDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState(
    params.destination || params.search || ""
  );

  const primary = brandKey === "travelpro" ? "#FF932C" : primaryColor || "#FF932C";

  useEffect(() => {
    let isMounted = true;
    getCarRentals(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setCars(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [brandKey]);

  const categories = useMemo(() => {
    const list = Array.from(new Set(cars.map((c) => c.Category))).filter(Boolean);
    return ["All", ...list];
  }, [cars]);

  const filteredCars = useMemo(() => {
    return cars.filter((c) => {
      if (selectedCategory !== "All" && c.Category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (
        searchQuery &&
        !c.Title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !c.City.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(c.Country || "").toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [cars, selectedCategory, searchQuery]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: "100%", maxWidth: containerMaxWidth, alignSelf: "center" }}>
          <View style={styles.headerTop}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#0F172A" />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>
                {brandKey === "mytravel" ? "Global Car Rentals" : "Langkawi Car Rentals"}
              </Text>
              <Text style={styles.headerSubtitle}>{cars.length} self-drive vehicles available</Text>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search car model, city, or country..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#94A3B8"
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={16} color="#94A3B8" />
              </Pressable>
            ) : null}
          </View>

          {/* Category Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.categoryChip,
                    isSelected && { backgroundColor: primary, borderColor: primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      isSelected && { color: "#FFFFFF", fontWeight: "800" },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={primary} />
          <Text style={styles.loadingText}>Loading vehicles...</Text>
        </View>
      ) : filteredCars.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="car-outline" size={48} color="#94A3B8" />
          <Text style={styles.emptyTitle}>No vehicles found</Text>
          <Text style={styles.emptySubtitle}>Try adjusting your search query or category filter</Text>
        </View>
      ) : (
        <FlatList
          key={`cars-grid-${gridColumns}`}
          data={filteredCars}
          numColumns={gridColumns}
          keyExtractor={(item) => item.Id}
          style={{ flex: 1 }}
          columnWrapperStyle={
            gridColumns > 1
              ? { gap: gridGap, maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" }
              : undefined
          }
          contentContainerStyle={[
            styles.listContent,
            { padding: gridPadding, gap: gridGap, paddingBottom: insets.bottom + 24 },
          ]}
          ListFooterComponent={
            brandKey === "mytravel" ? (
              <View style={{ marginHorizontal: -gridPadding, marginTop: 12 }}>
                <Footer />
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const wishlisted = isWishlisted(item.Id);
            const mainImg = (item.Images && item.Images[0]) || "";

            return (
              <Pressable
                style={({ pressed }) => [
                  styles.card,
                  gridColumns > 1
                    ? { width: cardWidth }
                    : { maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" },
                  pressed && { opacity: 0.95, transform: [{ scale: 0.99 }] },
                ]}
                onPress={() => router.push(`/car-rental/${item.Id}` as never)}
              >
                {/* Image Banner */}
                <View style={[styles.imageContainer, { height: cardImageHeight }]}>
                  <Image
                    source={{ uri: mainImg }}
                    style={styles.cardImage}
                    contentFit="contain"
                    transition={200}
                  />
                  <View style={[styles.badge, { backgroundColor: primary }]}>
                    <Text style={styles.badgeText}>{item.Category}</Text>
                  </View>

                  <Pressable
                    style={styles.wishlistBtn}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: item.Id,
                        type: "carrental",
                        title: item.Title,
                        subtitle: `${item.Category} • ${item.Seats} Seater`,
                        image: mainImg,
                        price: `$${item.PricePerDay}/day`,
                        rating: item.Rating,
                        link: `/car-rental/${item.Id}`,
                        location: item.City,
                      });
                    }}
                    hitSlop={8}
                  >
                    <Ionicons
                      name={wishlisted ? "heart" : "heart-outline"}
                      size={18}
                      color={wishlisted ? "#E11D48" : "#475569"}
                    />
                  </Pressable>
                </View>

                {/* Card Details */}
                <View style={styles.cardBody}>
                  <View style={styles.titleRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.Title}
                    </Text>
                    <View style={styles.ratingBox}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.ratingText}>{item.Rating.toFixed(1)}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardLocation} numberOfLines={1}>
                    📍 {item.Location || `${item.City}, ${item.Country || "Malaysia"}`}
                  </Text>

                  {/* Vehicle Specs Grid */}
                  <View style={styles.specsRow}>
                    <View style={styles.specItem}>
                      <Ionicons name="people-outline" size={14} color="#64748B" />
                      <Text style={styles.specText}>{item.Seats} Seats</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Ionicons name="briefcase-outline" size={14} color="#64748B" />
                      <Text style={styles.specText}>{item.LargeBags || 3} Bags</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Ionicons name="cog-outline" size={14} color="#64748B" />
                      <Text style={styles.specText}>{item.Transmission}</Text>
                    </View>
                    <View style={styles.specItem}>
                      <Ionicons name="speedometer-outline" size={14} color="#64748B" />
                      <Text style={styles.specText}>{item.FuelType}</Text>
                    </View>
                  </View>

                  {/* Features */}
                  <View style={styles.featureChips}>
                    {item.Features.slice(0, 2).map((feat, idx) => (
                      <View key={idx} style={styles.featureChip}>
                        <Text style={styles.featureChipText}>✓ {feat}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Price & Action */}
                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.priceLabel}>Daily Rate</Text>
                      <View style={styles.priceRow}>
                        <Text style={styles.priceValue}>${item.PricePerDay}</Text>
                        <Text style={styles.priceUnit}> / day</Text>
                      </View>
                    </View>

                    <Pressable
                      style={[styles.bookBtn, { backgroundColor: primary }]}
                      onPress={() => router.push(`/car-rental/${item.Id}` as never)}
                    >
                      <Text style={styles.bookBtnText}>Book Now</Text>
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    padding: 0,
  },
  categoryScroll: {
    paddingVertical: 10,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  imageContainer: {
    width: "100%",
    height: 160,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  wishlistBtn: {
    position: "absolute",
    top: 10,
    right: 10,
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
  cardBody: {
    padding: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#B45309",
  },
  cardLocation: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  specsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  specItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: "45%",
  },
  specText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  featureChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  featureChip: {
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#FFEDD5",
  },
  featureChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#C2410C",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  priceLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },
  priceUnit: {
    fontSize: 11,
    color: "#64748B",
  },
  bookBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  bookBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
});
