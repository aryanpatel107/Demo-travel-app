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
import { getTransfers } from "@/lib/moduleDataService";
import type { TransferDetail } from "@/data/detailedModuleData";
import { useResponsive } from "@/hooks/useResponsive";
import Footer from "@/components/Footer";
import { theme } from "@/constants/theme";

export default function MobileTransfersListingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ destination?: string; search?: string }>();
  const insets = useSafeAreaInsets();
  const { gridColumns, cardWidth, gridGap, gridPadding, cardImageHeight, containerMaxWidth } = useResponsive();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [transfers, setTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState("All");
  const [searchQuery, setSearchQuery] = useState(
    params.destination || params.search || ""
  );

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    let isMounted = true;
    getTransfers(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setTransfers(data);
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

  const cities = useMemo(() => {
    const list = Array.from(new Set(transfers.map((t) => t.City))).filter(Boolean);
    return ["All", ...list];
  }, [transfers]);

  const filtered = useMemo(() => {
    return transfers.filter((t) => {
      if (selectedCity !== "All" && t.City.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (
        searchQuery &&
        !t.Title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !t.Route.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !t.City.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(t.Country || "").toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [transfers, selectedCity, searchQuery]);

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
              <Text style={styles.headerTitle}>Airport & City Transfers</Text>
              <Text style={styles.headerSubtitle}>{transfers.length} private chauffeur routes</Text>
            </View>
          </View>

          {/* Search Input */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search transfer route or city..."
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

          {/* City Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityScroll}>
            {cities.map((city) => {
              const isSelected = selectedCity === city;
              return (
                <Pressable
                  key={city}
                  onPress={() => setSelectedCity(city)}
                  style={[
                    styles.cityChip,
                    isSelected && { backgroundColor: primary, borderColor: primary },
                  ]}
                >
                  <Text style={[styles.cityChipText, isSelected && { color: "#FFFFFF", fontWeight: "800" }]}>
                    {city}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Listing Content */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={primary} />
          <Text style={styles.loadingText}>Loading transfer routes...</Text>
        </View>
      ) : (
        <FlatList
          key={`transfers-grid-${gridColumns}`}
          data={filtered}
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
            { padding: gridPadding, gap: gridGap, paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No Transfers Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your city filter or search terms.</Text>
            </View>
          }
          ListFooterComponent={
            brandKey === "mytravel" ? (
              <View style={{ marginHorizontal: -gridPadding, marginTop: 12 }}>
                <Footer />
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const wish = isWishlisted(item.Id);
            const lowestPrice =
              item.VehicleTypes.length > 0
                ? Math.min(...item.VehicleTypes.map((v) => Number(v.Price) || 0))
                : brandKey === "mytravel"
                ? 65
                : 2400;
            const currencyCode =
              item.VehicleTypes[0]?.Currency ||
              (brandKey === "wanderly" ? "INR" : "USD");
            const currencyPrefix = currencyCode === "INR" ? "₹" : `${currencyCode} `;
            return (
              <Pressable
                style={[
                  styles.card,
                  gridColumns > 1
                    ? { width: cardWidth }
                    : { maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" },
                ]}
                onPress={() => router.push(`/transfers/${item.Id}` as any)}
              >
                <View style={[styles.cardImageContainer, { height: cardImageHeight }]}>
                  <Image source={{ uri: item.Images[0] || item.VehicleTypes[0]?.ImageUrl }} style={styles.cardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.heartBtn, wish && styles.heartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: item.Id,
                        type: "transfer",
                        title: item.Title,
                        subtitle: item.Route,
                        image: item.Images[0] || item.VehicleTypes[0]?.ImageUrl || "",
                        price: `${currencyPrefix}${lowestPrice}`,
                        rating: item.Rating,
                        link: `/transfers/${item.Id}`,
                        location: item.City,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={18} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                </View>

                <View style={styles.cardBody}>
                  <Text style={styles.cardCategory}>Private Fleet • {item.City}</Text>
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.Title}</Text>
                  <Text style={styles.cardRoute} numberOfLines={1}>🛣️ {item.Route}</Text>
                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.pricePrefix}>Starting from</Text>
                      <Text style={styles.priceVal}>{currencyPrefix}{lowestPrice.toLocaleString()} <Text style={styles.priceUnit}>/ vehicle</Text></Text>
                    </View>
                    <View style={[styles.detailsBtn, { backgroundColor: primary }]}>
                      <Text style={styles.detailsBtnText}>Book Chauffeur →</Text>
                    </View>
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
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#F1F5F9", alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  headerSubtitle: { fontSize: 11, color: "#64748B" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: "#0F172A" },
  cityScroll: { gap: 8, marginTop: 10, paddingBottom: 2 },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cityChipText: { fontSize: 11, fontWeight: "600", color: "#475569" },
  centerBox: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10 },
  loadingText: { fontSize: 13, color: "#64748B" },
  listContent: { padding: 16, gap: 16 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImageContainer: { width: "100%", height: 160, position: "relative" },
  cardImage: { width: "100%", height: "100%" },
  heartBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  heartBtnActive: { backgroundColor: "#FFFFFF" },
  cardBody: { padding: 14 },
  cardCategory: { fontSize: 10, fontWeight: "800", color: "#64748B", textTransform: "uppercase" },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A", marginTop: 2 },
  cardRoute: { fontSize: 12, color: "#475569", marginTop: 4, fontWeight: "600" },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  pricePrefix: { fontSize: 9, color: "#94A3B8", fontWeight: "700", textTransform: "uppercase" },
  priceVal: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  priceUnit: { fontSize: 11, fontWeight: "400", color: "#64748B" },
  detailsBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  detailsBtnText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  emptyBox: { alignItems: "center", justifyContent: "center", paddingVertical: 60, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  emptySubtitle: { fontSize: 12, color: "#64748B" },
});

