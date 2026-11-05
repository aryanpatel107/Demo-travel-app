import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getRestaurantById } from "@/lib/moduleDataService";
import type { RestaurantDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileRestaurantDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [partySize, setPartySize] = useState("2 Diners");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getRestaurantById(id)
      .then((data) => {
        if (isMounted) {
          setRestaurant(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleReserve = () => {
    if (!guestName || !guestPhone) {
      Alert.alert("Details Required", "Please enter guest name and phone number.");
      return;
    }
    Alert.alert(
      "Table Reserved!",
      `Table for ${partySize} reserved at ${restaurant?.Name} for ${guestName}! Special Jain/Veg care noted.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading restaurant details...</Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Restaurant Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={styles.heroWrapper}>
          <Image source={{ uri: restaurant.Images[0] }} style={styles.heroImage} contentFit="cover" />
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: restaurant.Id,
                type: "restaurant",
                title: restaurant.Name,
                subtitle: `${restaurant.Cuisine} • ${restaurant.City}`,
                image: restaurant.Images[0] || "",
                price: restaurant.PriceLevel,
                rating: restaurant.Rating,
                link: `/restaurants/${restaurant.Id}`,
                location: `${restaurant.City}, ${restaurant.Country}`,
              });
            }}
          >
            <Ionicons
              name={isWishlisted(restaurant.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(restaurant.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
          <View style={styles.heroBadgeRow}>
            <View style={styles.vegBadge}>
              <Text style={styles.vegBadgeText}>🌱 100% Pure Veg & Jain</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(restaurant.Rating ?? (restaurant as any).rating ?? 4.8).toFixed(1)} ({restaurant.ReviewsCount ?? (restaurant as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryText}>{restaurant.PriceLevel} • {restaurant.Cuisine}</Text>
          <Text style={styles.title}>{restaurant.Name}</Text>
          <Text style={styles.locationText}>
            <Ionicons name="location-outline" size={14} color="#64748b" /> {restaurant.Address}, {restaurant.City}
          </Text>
          <Text style={styles.hoursText}>🕒 Hours: {restaurant.OpeningHours}</Text>

          {/* Features */}
          <Text style={styles.sectionHeader}>Dietary Care & Features</Text>
          <View style={styles.featuresWrap}>
            {restaurant.Features.map((f, idx) => (
              <View key={idx} style={styles.featureChip}>
                <Ionicons name="leaf" size={12} color="#10b981" />
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>

          {/* Menu Highlights */}
          <Text style={styles.sectionHeader}>Chef's Special Dishes</Text>
          {restaurant.MenuHighlights.map((dish, idx) => (
            <View key={idx} style={styles.dishRow}>
              <Text style={styles.dishIcon}>🍲</Text>
              <Text style={styles.dishText}>{dish}</Text>
            </View>
          ))}

          {/* Table Reservation Form */}
          <Text style={styles.sectionHeader}>Table Reservation</Text>
          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Party Size</Text>
            <TextInput
              style={styles.textInput}
              value={partySize}
              onChangeText={setPartySize}
            />
            <Text style={styles.inputLabel}>Guest Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Aryan Patel"
              value={guestName}
              onChangeText={setGuestName}
            />
            <Text style={styles.inputLabel}>WhatsApp Phone</Text>
            <TextInput
              style={styles.textInput}
              placeholder="+91 9875095616"
              keyboardType="phone-pad"
              value={guestPhone}
              onChangeText={setGuestPhone}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>Priority Table Booking</Text>
          <Text style={styles.bottomBarPrice}>Free Reservation</Text>
        </View>
        <Pressable style={[styles.bottomBarBtn, { backgroundColor: primary }]} onPress={handleReserve}>
          <Text style={styles.bottomBarBtnText}>Reserve Table</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: { marginTop: 12, fontSize: 14, color: "#64748b" },
  notFoundTitle: { fontSize: 18, fontWeight: "bold", color: "#1e293b", marginBottom: 12 },
  backBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  backBtnText: { color: "#fff", fontWeight: "bold" },
  heroWrapper: { width: "100%", height: 230, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  backIconBtn: {
    position: "absolute",
    left: 16,
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  wishlistIconBtn: {
    position: "absolute",
    right: 16,
    height: 40,
    width: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  heroBadgeRow: { position: "absolute", bottom: 12, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  vegBadge: { backgroundColor: "#10b981", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  vegBadgeText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  ratingBadge: { backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontWeight: "bold", fontSize: 12, color: "#0f172a" },
  body: { padding: 16 },
  categoryText: { fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" },
  title: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  locationText: { fontSize: 13, color: "#64748b", marginTop: 4 },
  hoursText: { fontSize: 12, color: "#475569", marginTop: 2, fontWeight: "500" },
  sectionHeader: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginTop: 22, marginBottom: 10 },
  featuresWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  featureChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#f0fdf4", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#bbf7d0" },
  featureText: { fontSize: 11, color: "#166534", fontWeight: "bold" },
  dishRow: { flexDirection: "row", gap: 10, alignItems: "center", marginBottom: 8, backgroundColor: "#fff", padding: 10, borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  dishIcon: { fontSize: 16 },
  dishText: { fontSize: 13, fontWeight: "bold", color: "#1e293b" },
  formCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  inputLabel: { fontSize: 11, fontWeight: "bold", color: "#475569", textTransform: "uppercase", marginBottom: 4 },
  textInput: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 12, color: "#0f172a" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bottomBarLabel: { fontSize: 12, fontWeight: "bold", color: "#475569" },
  bottomBarPrice: { fontSize: 16, fontWeight: "900", color: "#10b981" },
  bottomBarBtn: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  bottomBarBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});

