import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";

const GUJJU_DESTINATIONS = [
  {
    id: "dubai",
    title: "Dubai, UAE",
    subtitle: "Luxury Skyline & Desert Safari",
    rating: 4.9,
    price: "₹34,999",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    badge: "Bestseller",
  },
  {
    id: "maldives",
    title: "Maldives",
    subtitle: "Overwater Villas & Pristine Lagoons",
    rating: 5.0,
    price: "₹68,500",
    days: "4 Days / 3 Nights",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80",
    badge: "Top Rated",
  },
  {
    id: "kashmir",
    title: "Kashmir, India",
    subtitle: "Paradise On Earth & Dal Lake Shikara",
    rating: 4.8,
    price: "₹22,999",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
    badge: "Family Favorite",
  },
  {
    id: "bali",
    title: "Bali, Indonesia",
    subtitle: "Tropical Beaches, Temples & Waterfalls",
    rating: 4.9,
    price: "₹42,000",
    days: "7 Days / 6 Nights",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    badge: "Trending",
  },
  {
    id: "singapore",
    title: "Singapore",
    subtitle: "Marina Bay, Sentosa & Night Safari",
    rating: 4.8,
    price: "₹49,999",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    badge: "Popular",
  },
  {
    id: "kerala",
    title: "Kerala, India",
    subtitle: "Munnar Tea Hills & Alleppey Houseboat",
    rating: 4.9,
    price: "₹18,500",
    days: "5 Days / 4 Nights",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80",
    badge: "Relaxing",
  },
];

const TRIPGO_DESTINATIONS = [
  {
    id: "bali",
    title: "Bali & Nusa Penida",
    subtitle: "Cliffside Temples, Private Villas & Surf",
    rating: 4.9,
    price: "$499",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    badge: "Curated Pick",
  },
  {
    id: "bangkok-phuket",
    title: "Bangkok & Phuket, Thailand",
    subtitle: "Grand Palace, Night Markets & Phi Phi Island",
    rating: 4.8,
    price: "$650",
    days: "7 Days / 6 Nights",
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80",
    badge: "Most Popular",
  },
  {
    id: "tokyo-kyoto",
    title: "Tokyo & Kyoto, Japan",
    subtitle: "Shinkansen, Historic Shrines & Cherry Blossoms",
    rating: 5.0,
    price: "$1,299",
    days: "8 Days / 7 Nights",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    badge: "Top Experience",
  },
  {
    id: "danang",
    title: "Da Nang & Hoi An, Vietnam",
    subtitle: "Golden Bridge, Lantern City & Marble Mountains",
    rating: 4.9,
    price: "$520",
    days: "6 Days / 5 Nights",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
    badge: "Trending",
  },
];

const TECHNO_DESTINATIONS = [
  {
    id: "dubai-b2b",
    title: "Dubai Corporate Hub",
    subtitle: "Wholesale Portfolio & Luxury Suites",
    rating: 4.9,
    price: "$120 / night",
    days: "Instant XML Confirmation",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    badge: "Wholesale Direct",
  },
  {
    id: "singapore-b2b",
    title: "Singapore Commercial Grid",
    subtitle: "Direct API Feeds & Net Rates",
    rating: 4.8,
    price: "$145 / night",
    days: "Real-time Availability",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    badge: "Corporate Direct",
  },
  {
    id: "london-b2b",
    title: "London Central Net",
    subtitle: "500+ Global Verified Properties",
    rating: 4.9,
    price: "$195 / night",
    days: "Corporate Billing",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    badge: "Enterprise Desk",
  },
];

export default function BrandDestinations() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const isWide = width >= 1100;

  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const activeKey =
    brandKey === "travelpro"
      ? "travelpro"
      : brandKey === "mytravel"
        ? "mytravel"
        : "wanderly";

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

  const items =
    activeKey === "travelpro"
      ? TRIPGO_DESTINATIONS
      : activeKey === "mytravel"
        ? TECHNO_DESTINATIONS
        : GUJJU_DESTINATIONS;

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

      {/* Destinations Responsive Grid */}
      <View style={[styles.list, isDesktop ? styles.listDesktop : null]}>
        {items.map((item) => {
          const wishlisted = isWishlisted(item.id);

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
                  source={{ uri: item.image }}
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
                  <Text style={styles.badgeText}>{item.badge}</Text>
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
                    <Text style={styles.daysText}>{item.days}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Text style={styles.ratingText}>★ {item.rating}</Text>
                  </View>
                </View>

                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>

                <View style={styles.priceRow}>
                  <View>
                    <Text style={styles.priceLabel}>Starting from</Text>
                    <Text style={[styles.priceValue, { color: resolvedPrimary }]}>
                      {item.price}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 1180,
    marginHorizontal: "auto",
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
