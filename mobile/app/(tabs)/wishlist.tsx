import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist, UniversalWishlistItem } from "@/contexts/WishlistContext";
import DestinationCard from "@/components/DestinationCard";
import { BrandEmptyState } from "@/components/brand/BrandState";
import { theme } from "@/constants/theme";

type FilterType = "ALL" | "HOTEL" | "TOUR" | "PACKAGE" | "TRANSFER" | "VISA" | "RESTAURANT" | "DESTINATION";

const FILTER_TABS: { key: FilterType; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "HOTEL", label: "Hotels" },
  { key: "TOUR", label: "Tours" },
  { key: "PACKAGE", label: "Packages" },
  { key: "TRANSFER", label: "Transfers" },
  { key: "VISA", label: "Visas" },
  { key: "RESTAURANT", label: "Dining" },
  { key: "DESTINATION", label: "Destinations" },
];

export default function WishlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const { isAuthenticated } = useAuth();
  const {
    wishlist,
    universalItems,
    wishlistCount,
    loading,
    refreshWishlist,
    removeItem,
  } = useWishlist();

  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  const primary = primaryColor || theme.colors.teal;
  const brandName = branding.name || "GujjuTours";

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshWishlist();
    setRefreshing(false);
  }, [refreshWishlist]);

  // Combined list of display items
  const filteredItems = useMemo(() => {
    let result: Array<
      | { kind: "universal"; data: UniversalWishlistItem }
      | { kind: "destination"; data: any }
    > = [];

    // Filter universal items
    universalItems.forEach((item) => {
      const typeUpper = item.type.toUpperCase();
      if (
        activeFilter === "ALL" ||
        (activeFilter === "HOTEL" && typeUpper === "HOTEL") ||
        (activeFilter === "TOUR" && typeUpper === "TOUR") ||
        (activeFilter === "PACKAGE" && typeUpper === "PACKAGE") ||
        (activeFilter === "TRANSFER" && typeUpper === "TRANSFER") ||
        (activeFilter === "VISA" && typeUpper === "VISA") ||
        (activeFilter === "RESTAURANT" && typeUpper === "RESTAURANT")
      ) {
        result.push({ kind: "universal", data: item });
      }
    });

    // Destination items
    if (activeFilter === "ALL" || activeFilter === "DESTINATION") {
      wishlist.forEach((item) => {
        if (item.destination) {
          result.push({ kind: "destination", data: item });
        }
      });
    }

    return result;
  }, [universalItems, wishlist, activeFilter]);

  // If not authenticated, require login
  if (!isAuthenticated) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <View style={[styles.iconCircle, { backgroundColor: `${primary}15` }]}>
          <FontAwesome5 name="heart" size={36} color={primary} />
        </View>
        <Text style={styles.notLoggedInTitle}>Save your dream destinations & stays</Text>
        <Text style={styles.notLoggedInSubtitle}>
          Sign in or explore our stays, tours, and packages to save items to your personal wishlist.
        </Text>
        <Pressable
          style={[styles.primaryButton, { backgroundColor: primary }]}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.primaryButtonText}>Sign In / Create Account</Text>
        </Pressable>
        <Pressable
          style={styles.textButton}
          onPress={() =>
            router.push((isTechnoheaven ? "/packages" : "/(tabs)/destinations") as never)
          }
        >
          <Text style={[styles.textButtonLabel, { color: primary }]}>
            {isTechnoheaven ? "Explore Holiday Packages" : "Browse Destinations"}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { maxWidth: 1120, width: "100%", alignSelf: "center" }]}>
        <Text style={[styles.eyebrow, { color: primary }]}>SAVED ITEMS</Text>
        <Text style={styles.title}>My Wishlist</Text>
        <Text style={styles.subtitle}>
          {wishlistCount === 1
            ? "1 item saved to your bucket list"
            : `${wishlistCount} items saved to your bucket list`}
        </Text>

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
          style={styles.filterContainer}
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveFilter(tab.key)}
                style={[
                  styles.filterTab,
                  isActive
                    ? { backgroundColor: primary, borderColor: primary }
                    : styles.filterTabInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    isActive
                      ? styles.filterTabTextActive
                      : styles.filterTabTextInactive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={primary} />
          <Text style={styles.loadingText}>Loading your wishlist...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) =>
            item.kind === "universal"
              ? `uni-${item.data.id}`
              : `dest-${item.data.id || item.data.destinationId}`
          }
          contentContainerStyle={[
            styles.listContent,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 40,
              maxWidth: 1120,
              width: "100%",
              alignSelf: "center",
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[primary]}
              tintColor={primary}
            />
          }
          ListEmptyComponent={
            <BrandEmptyState
              title="Nothing saved here"
              description="No saved items found for this category. Tap the heart icon on any hotel, tour, or package to add it."
              actionLabel="Explore Now"
              onAction={() => router.push("/(tabs)/destinations")}
            />
          }
          renderItem={({ item }) => {
            if (item.kind === "destination") {
              return (
                <DestinationCard
                  destination={item.data.destination}
                  onPress={() =>
                    router.push(`/destinations/${item.data.destination.id}` as any)
                  }
                />
              );
            }

            const uItem = item.data;
            return (
              <Pressable
                style={styles.card}
                onPress={() => {
                  if (uItem.link) {
                    router.push(uItem.link as any);
                  }
                }}
              >
                <View style={styles.cardImageContainer}>
                  <Image
                    source={{ uri: uItem.image }}
                    style={styles.cardImage}
                    contentFit="cover"
                    transition={250}
                  />
                  <View style={styles.cardTopBadgeRow}>
                    <View style={[styles.typeBadge, { backgroundColor: primary }]}>
                      <Text style={styles.typeBadgeText}>
                        {uItem.type.toUpperCase()}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.removeBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        removeItem(uItem.id);
                      }}
                      accessibilityLabel="Remove from wishlist"
                    >
                      <Ionicons name="trash-outline" size={16} color="#ef4444" />
                    </Pressable>
                  </View>
                  {uItem.rating ? (
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={12} color="#f59e0b" />
                      <Text style={styles.ratingBadgeText}>
                        {Number(uItem.rating).toFixed(1)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.cardBody}>
                  {uItem.location ? (
                    <View style={styles.locationRow}>
                      <Ionicons name="location-outline" size={13} color="#64748b" />
                      <Text style={styles.locationText} numberOfLines={1}>
                        {uItem.location}
                      </Text>
                    </View>
                  ) : null}
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {uItem.title}
                  </Text>
                  {uItem.subtitle ? (
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                      {uItem.subtitle}
                    </Text>
                  ) : null}

                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.pricePrefix}>Starting from</Text>
                      <Text style={styles.priceValue}>
                        {typeof uItem.price === "number"
                          ? `₹${uItem.price.toLocaleString()}`
                          : uItem.price || "Check Price"}
                      </Text>
                    </View>
                    <View style={[styles.viewDetailsBtn, { backgroundColor: primary }]}>
                      <Text style={styles.viewDetailsText}>View Details →</Text>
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
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: "800",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 18,
  },
  filterContainer: {
    marginTop: 14,
  },
  filterScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterTabInactive: {
    backgroundColor: "#f1f5f9",
    borderColor: "#e2e8f0",
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "700",
  },
  filterTabTextActive: {
    color: "#ffffff",
  },
  filterTabTextInactive: {
    color: "#475569",
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  notLoggedInTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 8,
  },
  notLoggedInSubtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  primaryButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    width: "100%",
    maxWidth: 280,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  textButton: {
    marginTop: 14,
    padding: 8,
  },
  textButtonLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImageContainer: {
    width: "100%",
    height: 180,
    position: "relative",
    backgroundColor: "#e2e8f0",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardTopBadgeRow: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  ratingBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingBadgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },
  cardBody: {
    padding: 16,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  pricePrefix: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  priceValue: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0f172a",
  },
  viewDetailsBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewDetailsText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
});
