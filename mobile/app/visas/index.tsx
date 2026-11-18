import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getVisas } from "@/lib/moduleDataService";
import type { VisaDetail } from "@/data/detailedModuleData";
import { useResponsive } from "@/hooks/useResponsive";
import Footer from "@/components/Footer";
import { theme } from "@/constants/theme";

export default function MobileVisasListingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ destination?: string; search?: string }>();
  const insets = useSafeAreaInsets();
  const { gridColumns, cardWidth, gridGap, gridPadding, cardImageHeight, containerMaxWidth } = useResponsive();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [visas, setVisas] = useState<VisaDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(
    params.destination || params.search || ""
  );

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    let isMounted = true;
    getVisas(brandKey || undefined)
      .then((data) => {
        if (isMounted) {
          setVisas(data);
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

  const filtered = useMemo(() => {
    return visas.filter((v) => {
      if (
        searchQuery &&
        !v.Title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !v.Country.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(v.Description || "").toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [visas, searchQuery]);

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
              <Text style={styles.headerTitle}>Visa Assistance Services</Text>
              <Text style={styles.headerSubtitle}>{visas.length} official electronic visas & tourist permits</Text>
            </View>
          </View>

          {/* Search Input */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search destination country..."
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
        </View>
      </View>

      {/* Listing Content */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={primary} />
          <Text style={styles.loadingText}>Loading visa services...</Text>
        </View>
      ) : (
        <FlatList
          key={`visas-grid-${gridColumns}`}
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
              <Text style={styles.emptyTitle}>No Visas Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search terms.</Text>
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
            const firstType = item.VisaTypes[0];
            const feeCurrency = firstType?.Currency || (brandKey === "wanderly" ? "INR" : "USD");
            const feeDisplay =
              firstType?.Fees !== undefined
                ? `${feeCurrency === "INR" ? "₹" : `${feeCurrency} `}${firstType.Fees}`
                : brandKey === "mytravel"
                  ? "USD 95"
                  : "₹7,200";
            return (
              <Pressable
                style={[
                  styles.card,
                  gridColumns > 1
                    ? { width: cardWidth }
                    : { maxWidth: containerMaxWidth, width: "100%", alignSelf: "center" },
                ]}
                onPress={() => router.push(`/visas/${item.Id}` as any)}
              >
                <View style={[styles.cardImageContainer, { height: cardImageHeight }]}>
                  <Image source={{ uri: item.HeroImage }} style={styles.cardImage} contentFit="cover" />
                  <Pressable
                    style={[styles.heartBtn, wish && styles.heartBtnActive]}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleItemWishlist({
                        id: item.Id,
                        type: "visa",
                        title: item.Title,
                        subtitle: `${item.Country} • ${firstType?.Name || "Tourist Visa"}`,
                        image: item.HeroImage || "",
                        price: firstType?.Fees,
                        link: `/visas/${item.Id}`,
                        location: item.Country,
                      });
                    }}
                  >
                    <Ionicons name={wish ? "heart" : "heart-outline"} size={18} color={wish ? "#EF4444" : "#FFFFFF"} />
                  </Pressable>
                  <View style={styles.successBadge}>
                    <Text style={styles.successBadgeText}>✓ {item.SuccessRate}% Approval</Text>
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <Text style={styles.cardCategory}>Official E-Visa • {item.Country}</Text>
                  <Text style={styles.cardTitle} numberOfLines={1}>{item.Title}</Text>
                  <Text style={styles.cardDesc} numberOfLines={2}>{item.Description}</Text>
                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.pricePrefix}>Processing from</Text>
                      <Text style={styles.priceVal}>{feeDisplay}</Text>
                    </View>
                    <View style={[styles.detailsBtn, { backgroundColor: primary }]}>
                      <Text style={styles.detailsBtnText}>Apply Now →</Text>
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
    paddingBottom: 12,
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
  successBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "#10B981",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  successBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  cardBody: { padding: 14 },
  cardCategory: { fontSize: 10, fontWeight: "800", color: "#64748B", textTransform: "uppercase" },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A", marginTop: 2 },
  cardDesc: { fontSize: 12, color: "#64748B", marginTop: 4, lineHeight: 17 },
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
  detailsBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  detailsBtnText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  emptyBox: { alignItems: "center", justifyContent: "center", paddingVertical: 60, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  emptySubtitle: { fontSize: 12, color: "#64748B" },
});

