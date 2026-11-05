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
import { getPackageById } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobilePackageDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paxCount, setPaxCount] = useState(2);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getPackageById(id)
      .then((data) => {
        if (isMounted) {
          setPkg(data);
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

  const handleBook = () => {
    if (!leadName || !leadPhone) {
      Alert.alert("Details Required", "Please enter traveler name and phone.");
      return;
    }
    Alert.alert(
      "Holiday Package Confirmed!",
      `Package for ${pkg?.Title} (${paxCount} travelers) booked for ${leadName}! Details sent to WhatsApp.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading package itinerary...</Text>
      </View>
    );
  }

  if (!pkg) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Package Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const totalPrice = Number(pkg.Price ?? (pkg as any).price ?? 0) * paxCount;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={styles.heroWrapper}>
          <Image source={{ uri: pkg.Images[0] }} style={styles.heroImage} contentFit="cover" />
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: pkg.Id,
                type: "package",
                title: pkg.Title,
                subtitle: `${pkg.DurationDays}D/${pkg.DurationNights}N - ${pkg.Destinations.join(", ")}`,
                image: pkg.Images[0] || "",
                price: pkg.Price,
                rating: pkg.Rating,
                link: `/packages/${pkg.Id}`,
                location: pkg.Destinations.join(", "),
              });
            }}
          >
            <Ionicons
              name={isWishlisted(pkg.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(pkg.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
          <View style={styles.heroBadgeRow}>
            <View style={styles.durationBadge}>
              <Text style={styles.durationBadgeText}>{pkg.DurationDays}D / {pkg.DurationNights}N</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(pkg.Rating ?? (pkg as any).rating ?? 4.9).toFixed(1)} ({pkg.ReviewsCount ?? (pkg as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryText}>Holiday Package • {pkg.Destinations.join(" • ")}</Text>
          <Text style={styles.tourTitle}>{pkg.Title}</Text>
          <Text style={styles.tourSub}>{pkg.Subtitle}</Text>

          {/* Pricing Card */}
          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>All-Inclusive Per Person</Text>
              <Text style={styles.priceValue}>{pkg.Currency || (pkg as any).currency || "₹"} {Number(pkg.Price ?? (pkg as any).price ?? 0).toLocaleString()}</Text>
            </View>
            <View style={styles.paxCounter}>
              <Pressable style={styles.paxBtn} onPress={() => setPaxCount(Math.max(1, paxCount - 1))}>
                <Text style={styles.paxBtnText}>-</Text>
              </Pressable>
              <Text style={styles.paxVal}>{paxCount} Pax</Text>
              <Pressable style={styles.paxBtn} onPress={() => setPaxCount(paxCount + 1)}>
                <Text style={styles.paxBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          {/* Hotels Included */}
          <Text style={styles.sectionHeader}>Hotels Included</Text>
          <View style={styles.hotelsWrap}>
            {pkg.HotelsIncluded.map((hotelName, idx) => (
              <View key={idx} style={styles.hotelChip}>
                <Text style={styles.hotelChipText}>🏨 {hotelName}</Text>
              </View>
            ))}
          </View>

          {/* Day-Wise Itinerary */}
          <Text style={styles.sectionHeader}>Day-Wise Itinerary</Text>
          {pkg.DayWiseItinerary.map((day) => (
            <View key={day.Day} style={styles.dayCard}>
              <View style={styles.dayHeader}>
                <View style={[styles.dayBadge, { backgroundColor: primary }]}>
                  <Text style={styles.dayBadgeText}>Day {day.Day}</Text>
                </View>
                <Text style={styles.dayMeta}>🍽️ {day.Meals} • 🏨 {day.Hotel}</Text>
              </View>
              <Text style={styles.dayTitle}>{day.Title}</Text>
              <Text style={styles.dayDesc}>{day.Description}</Text>
            </View>
          ))}

          {/* Inclusions */}
          <Text style={styles.sectionHeader}>Package Inclusions</Text>
          {pkg.Inclusions.map((inc, idx) => (
            <View key={idx} style={styles.incRow}>
              <Ionicons name="checkmark" size={14} color="#10b981" />
              <Text style={styles.incText}>{inc}</Text>
            </View>
          ))}

          {/* Guest Booking Details */}
          <Text style={styles.sectionHeader}>Lead Traveler Information</Text>
          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Aryan Patel"
              value={leadName}
              onChangeText={setLeadName}
            />
            <Text style={styles.inputLabel}>WhatsApp Phone</Text>
            <TextInput
              style={styles.textInput}
              placeholder="+91 9875095616"
              keyboardType="phone-pad"
              value={leadPhone}
              onChangeText={setLeadPhone}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>Total Package ({paxCount} Pax)</Text>
          <Text style={styles.bottomBarPrice}>{pkg.Currency || (pkg as any).currency || "₹"} {Number(totalPrice ?? 0).toLocaleString()}</Text>
        </View>
        <Pressable style={[styles.bottomBarBtn, { backgroundColor: primary }]} onPress={handleBook}>
          <Text style={styles.bottomBarBtnText}>Book Package</Text>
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
  heroWrapper: { width: "100%", height: 250, position: "relative" },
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
  durationBadge: { backgroundColor: "rgba(0,0,0,0.75)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  durationBadgeText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  ratingBadge: { backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontWeight: "bold", fontSize: 12, color: "#0f172a" },
  body: { padding: 16 },
  categoryText: { fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" },
  tourTitle: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  tourSub: { fontSize: 13, color: "#64748b", marginTop: 4 },
  priceCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: "#e2e8f0" },
  priceLabel: { fontSize: 11, color: "#94a3b8", textTransform: "uppercase", fontWeight: "bold" },
  priceValue: { fontSize: 20, fontWeight: "900", color: "#0f172a" },
  paxCounter: { flexDirection: "row", alignItems: "center", gap: 10 },
  paxBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: "#e2e8f0", alignItems: "center", justifyContent: "center" },
  paxBtnText: { fontSize: 18, fontWeight: "bold", color: "#334155" },
  paxVal: { fontSize: 13, fontWeight: "bold", color: "#0f172a" },
  sectionHeader: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginTop: 22, marginBottom: 10 },
  hotelsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  hotelChip: { backgroundColor: "#eff6ff", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#bfdbfe" },
  hotelChipText: { fontSize: 12, fontWeight: "bold", color: "#1e40af" },
  dayCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  dayHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  dayBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  dayBadgeText: { color: "#fff", fontWeight: "900", fontSize: 11 },
  dayMeta: { fontSize: 11, color: "#64748b" },
  dayTitle: { fontSize: 14, fontWeight: "bold", color: "#0f172a" },
  dayDesc: { fontSize: 12, color: "#475569", marginTop: 4, lineHeight: 18 },
  incRow: { flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 6 },
  incText: { fontSize: 12, color: "#334155" },
  formCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  inputLabel: { fontSize: 11, fontWeight: "bold", color: "#475569", textTransform: "uppercase", marginBottom: 4 },
  textInput: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 12, color: "#0f172a" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bottomBarLabel: { fontSize: 12, fontWeight: "bold", color: "#475569" },
  bottomBarPrice: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  bottomBarBtn: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  bottomBarBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});

