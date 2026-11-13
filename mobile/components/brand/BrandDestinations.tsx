import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useLocalization } from "@/contexts/LocalizationContext";
import { getDestinations, type DestinationSummary } from "@/lib/moduleDataService";

export default function BrandDestinations() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 600;
  const isWide = width >= 900;

  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { formatPrice } = useLocalization();

  const activeKey =
    brandKey === "travelpro"
      ? "travelpro"
      : brandKey === "mytravel"
        ? "mytravel"
        : "wanderly";

  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeKey === "wanderly") return;
    let mounted = true;
    setLoading(true);
    getDestinations(activeKey)
      .then((list) => {
        if (mounted) setDestinations(list.slice(0, 6));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeKey]);

  if (activeKey === "wanderly") {
    return null;
  }

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  const headerInfo = {
    wanderly: {
      kicker: "TOP HOLIDAY ESCAPES",
      title: "Popular Destinations & Packages",
    },
    travelpro: {
      kicker: "HANDPICKED ASIAN JOURNEYS",
      title: "Curated Asian Highlights",
    },
    mytravel: {
      kicker: "B2B XML / API PORTFOLIOS",
      title: "Key Wholesale Markets",
    },
  }[activeKey];

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={[styles.kicker, { color: resolvedPrimary }]}>
            {headerInfo.kicker}
          </Text>
          <Text style={styles.title}>{headerInfo.title}</Text>
        </View>

        <Pressable
          onPress={() => router.push("/(tabs)/destinations")}
          style={styles.viewAllBtn}
        >
          <Text style={[styles.viewAllText, { color: resolvedPrimary }]}>
            View All Destinations →
          </Text>
        </Pressable>
      </View>

      {/* Destinations Responsive Grid (Live from SQL Server) */}
      {loading && destinations.length === 0 ? (
        <View style={{ paddingVertical: 20, alignItems: "center" }}>
          <ActivityIndicator size="small" color={resolvedPrimary} />
        </View>
      ) : (
        <View style={[styles.list, isDesktop ? styles.listDesktop : null]}>
          {destinations.map((item) => {
            const wishlisted = isWishlisted(item.id);
            const badgeText = (item.tags?.[0] || "Featured").replace(/^./, (c) => c.toUpperCase());

            return (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.card,
                  isWide
                    ? { width: "31.8%" }
                    : isDesktop
                      ? { width: "48.5%" }
                      : { width: "100%" },
                  pressed && { transform: [{ scale: 0.99 }] },
                ]}
                onPress={() => router.push("/(tabs)/destinations")}
              >
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.cardImage}
                    contentFit="cover"
                    transition={300}
                  />

                  {/* Badge Overlay */}
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: resolvedPrimary },
                    ]}
                  >
                    <Text style={styles.badgeText}>{badgeText}</Text>
                  </View>

                  {/* Wishlist Heart Button */}
                  <Pressable
                    style={styles.heartButton}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item.id);
                    }}
                    hitSlop={10}
                  >
                    <Ionicons
                      name={wishlisted ? "heart" : "heart-outline"}
                      size={18}
                      color={wishlisted ? "#EF4444" : "#FFFFFF"}
                    />
                  </Pressable>
                </View>

                <View style={styles.cardContent}>
                  <View style={styles.metaRow}>
                    <View style={styles.daysBadge}>
                      <Text style={styles.daysText}>{item.duration || `${item.durationDays} Days`}</Text>
                    </View>
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingText}>★ {item.rating}</Text>
                    </View>
                  </View>

                  <Text style={styles.itemTitle}>
                    {item.name}{item.country ? `, ${item.country}` : ""}
                  </Text>
                  <Text style={styles.itemSubtitle} numberOfLines={1}>
                    {item.description}
                  </Text>

                  <View style={styles.priceRow}>
                    <View>
                      <Text style={styles.priceLabel}>Starting from</Text>
                      <Text style={[styles.priceValue, { color: resolvedPrimary }]}>
                        {formatPrice(Number(item.price || 0), (item.currency || "USD") as any)}
                      </Text>
                    </View>

                  <Pressable
                    style={[styles.bookBtn, { backgroundColor: resolvedPrimary }]}
                    onPress={() => router.push("/(tabs)/destinations")}
                  >
                    <Text style={styles.bookBtnText}>Explore</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: -0.4,
  },
  viewAllBtn: {
    paddingBottom: 2,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: "800",
  },
  list: {
    gap: 16,
  },
  listDesktop: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 8,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 190,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  heartButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    padding: 16,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  daysBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  daysText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  ratingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#B45309",
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  itemSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 14,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },
  priceValue: {
    fontSize: 17,
    fontWeight: "900",
  },
  bookBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
