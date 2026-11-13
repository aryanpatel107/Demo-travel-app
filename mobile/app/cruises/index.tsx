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
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useLocalization } from "@/contexts/LocalizationContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getCruises } from "@/lib/moduleDataService";
import { useResponsive } from "@/hooks/useResponsive";
import Footer from "@/components/Footer";

export default function MobileCruisesListingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ destination?: string; search?: string }>();
  const insets = useSafeAreaInsets();
  const { gridColumns, cardWidth, gridGap, gridPadding, cardImageHeight, containerMaxWidth } = useResponsive();
  const { primaryColor, brandKey } = useBrandConfig();
  const { formatPrice } = useLocalization();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [cruises, setCruises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPort, setSelectedPort] = useState("All");
  const [selectedDuration, setSelectedDuration] = useState("All");
  const [searchQuery, setSearchQuery] = useState(
    params.destination || params.search || ""
  );

  const primary = brandKey === "wanderly" ? primaryColor || "#0284c7" : primaryColor || "#0284c7";

  useEffect(() => {
    let isMounted = true;
    getCruises(brandKey || "wanderly")
      .then((data) => {
        if (isMounted) {
          setCruises(data || []);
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

  const ports = useMemo(() => {
    const set = new Set<string>();
    cruises.forEach((c) => {
      const port = c.DeparturePort || c.departurePort;
      if (port) {
        const shortPort = port.split(",")[0].trim();
        set.add(shortPort);
      }
    });
    return ["All", ...Array.from(set)];
  }, [cruises]);

  const filteredCruises = useMemo(() => {
    return cruises.filter((c) => {
      const p = (c.DeparturePort || c.departurePort || "").toLowerCase();
      const matchPort = selectedPort === "All" || p.includes(selectedPort.toLowerCase());
      const nights = Number(c.DurationNights ?? c.durationNights ?? 3);
      const matchDuration =
        selectedDuration === "All" ||
        (selectedDuration === "short" && nights <= 4) ||
        (selectedDuration === "long" && nights > 4);
      const q = searchQuery.toLowerCase().trim();
      const t = (c.Title || c.title || "").toLowerCase();
      const s = (c.ShipName || c.shipName || "").toLowerCase();
      const dest = (c.Destination || c.destination || "").toLowerCase();
      const matchSearch =
        !q || t.includes(q) || s.includes(q) || p.includes(q) || dest.includes(q);

      return matchPort && matchDuration && matchSearch;
    });
  }, [cruises, selectedPort, selectedDuration, searchQuery]);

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
              <Text style={styles.headerTitle}>Ocean Cruises & Voyages</Text>
              <Text style={styles.headerSubtitle}>
                All-inclusive luxury liner sailings with gourmet dining
              </Text>
            </View>
          </View>

          {/* Search Input */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search port, ship name, or voyage..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          {/* Port Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {ports.map((port) => {
              const active = selectedPort === port;
              return (
                <Pressable
                  key={port}
                  onPress={() => setSelectedPort(port)}
                  style={[
                    styles.filterChip,
                    active && { backgroundColor: primary, borderColor: primary },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && { color: "#FFFFFF", fontWeight: "700" },
                    ]}
                  >
                    {port === "All" ? "All Departure Ports" : `⚓ ${port}`}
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
          <Text style={styles.loadingText}>Loading luxury sailings...</Text>
        </View>
      ) : filteredCruises.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="boat-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No cruises found</Text>
          <Text style={styles.emptySubtitle}>Try adjusting your port or duration filter</Text>
        </View>
      ) : (
        <FlatList
          key={`cruises-grid-${gridColumns}`}
          data={filteredCruises}
          numColumns={gridColumns}
          keyExtractor={(item) => item.Id || item.id}
          style={{ flex: 1 }}
          columnWrapperStyle={
            gridColumns > 1
              ? { gap: gridGap, maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" }
              : undefined
          }
          contentContainerStyle={[
            styles.listContent,
            { padding: gridPadding, gap: gridGap, paddingBottom: insets.bottom + 32 },
          ]}
          ListFooterComponent={
            brandKey === "mytravel" ? (
              <View style={{ marginHorizontal: -gridPadding, marginTop: 12 }}>
                <Footer />
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const id = item.Id || item.id;
            const title = item.Title || item.title;
            const subtitle = item.Subtitle || item.subtitle;
            const ship = item.ShipName || item.shipName || item.CruiseLine || item.cruiseLine;
            const nights = item.DurationNights || item.durationNights || 4;
            const days = item.DurationDays || item.durationDays || nights + 1;
            const price = Number(item.Price ?? item.price ?? 38500);
            const badge = item.Badge || item.badge || "Pure Veg Dining";
            const rating = Number(item.Rating ?? item.rating ?? 4.9);
            const departure = item.DeparturePort || item.departurePort || "Mumbai Port";
            const img = (item.Images && item.Images[0]) || (item.images && item.images[0]) || "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80";
            const wish = isWishlisted(id);

            return (
              <Pressable
                style={[
                  styles.card,
                  gridColumns > 1
                    ? { width: cardWidth }
                    : { maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" },
                ]}
                onPress={() => router.push(`/cruises/${id}` as any)}
              >
                <View style={[styles.cardImageContainer, { height: cardImageHeight }]}>
                  <Image source={{ uri: img }} style={styles.cardImage} contentFit="cover" />
                  <View style={styles.nightsBadge}>
                    <Text style={styles.nightsBadgeText}>{nights} Nights / {days} Days</Text>
                  </View>
                  <View style={styles.vegBadge}>
                    <Text style={styles.vegBadgeText}>🚢 {badge}</Text>
                  </View>
                  <Pressable
                    style={styles.cardWishlistBtn}
                    onPress={() =>
                      toggleItemWishlist({
                        id,
                        title,
                        subtitle,
                        image: img,
                        price: `${price}`,
                        rating,
                        link: `/cruises/${id}`,
                        location: item.City || item.city || "Cruise",
                        type: "cruise",
                      })
                    }
                  >
                    <Ionicons
                      name={wish ? "heart" : "heart-outline"}
                      size={20}
                      color={wish ? "#EF4444" : "#FFFFFF"}
                    />
                  </Pressable>
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.shipRow}>
                    <FontAwesome5 name="ship" size={12} color={primary} />
                    <Text style={[styles.shipText, { color: primary }]}>{ship}</Text>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {title}
                  </Text>
                  <Text style={styles.cardSubtitle} numberOfLines={1}>
                    {subtitle}
                  </Text>

                  <View style={styles.portRow}>
                    <Ionicons name="location-outline" size={13} color="#64748B" />
                    <Text style={styles.portText} numberOfLines={1}>
                      Departs: {departure}
                    </Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.priceLabel}>Starting from</Text>
                      <Text style={styles.priceValue}>{formatPrice(price)}</Text>
                      <Text style={styles.pricePax}>per guest • all meals incl.</Text>
                    </View>

                    <Pressable
                      style={[styles.bookBtn, { backgroundColor: primary }]}
                      onPress={() => router.push(`/cruises/${id}` as any)}
                    >
                      <Text style={styles.bookBtnText}>Book Cabin</Text>
                      <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 6,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    marginLeft: 8,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  loadingText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 10,
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...Platform.select({
      web: {
        boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
      },
      default: {
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
    }),
  },
  cardImageContainer: {
    position: "relative",
    height: 180,
    width: "100%",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  nightsBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  nightsBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  vegBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "#0284c7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  vegBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  cardWishlistBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardBody: {
    padding: 16,
  },
  shipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  shipText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: 20,
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 8,
  },
  portRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 14,
  },
  portText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  priceLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },
  pricePax: {
    fontSize: 10,
    color: "#64748B",
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
