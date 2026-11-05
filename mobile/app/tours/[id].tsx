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
import { getTourById } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileTourDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paxCount, setPaxCount] = useState(2);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getTourById(id)
      .then((data) => {
        if (isMounted) {
          setTour(data);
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
      Alert.alert("Details Required", "Please enter your name and phone number.");
      return;
    }
    Alert.alert(
      "Tour Confirmed!",
      `Activity tickets for ${tour?.Title} (${paxCount} travelers) have been booked for ${leadName}!`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading tour experience...</Text>
      </View>
    );
  }

  if (!tour) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Tour Experience Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const totalPrice = Number(tour.Price ?? (tour as any).price ?? 0) * paxCount;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={styles.heroWrapper}>
          <Image source={{ uri: tour.Images[0] }} style={styles.heroImage} contentFit="cover" />
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: tour.Id,
                type: "tour",
                title: tour.Title,
                subtitle: tour.Subtitle,
                image: tour.Images[0] || "",
                price: tour.Price,
                rating: tour.Rating,
                link: `/tours/${tour.Id}`,
                location: `${tour.City}, ${tour.Country}`,
              });
            }}
          >
            <Ionicons
              name={isWishlisted(tour.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(tour.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
          <View style={styles.heroBadgeRow}>
            <View style={styles.durationBadge}>
              <Text style={styles.durationBadgeText}>⏱ {tour.Duration}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(tour.Rating ?? (tour as any).rating ?? 4.9).toFixed(1)} ({tour.ReviewsCount ?? (tour as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryText}>{tour.Category} • {tour.City}, {tour.Country}</Text>
          <Text style={styles.tourTitle}>{tour.Title}</Text>
          <Text style={styles.tourSub}>{tour.Subtitle}</Text>

          {/* Pricing Card */}
          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>Price per person</Text>
              <Text style={styles.priceValue}>{tour.Currency || (tour as any).currency || "₹"} {Number(tour.Price ?? (tour as any).price ?? 0).toLocaleString()}</Text>
            </View>
            <View style={styles.paxCounter}>
              <Pressable
                style={styles.paxBtn}
                onPress={() => setPaxCount(Math.max(1, paxCount - 1))}
              >
                <Text style={styles.paxBtnText}>-</Text>
              </Pressable>
              <Text style={styles.paxVal}>{paxCount} Pax</Text>
              <Pressable
                style={styles.paxBtn}
                onPress={() => setPaxCount(paxCount + 1)}
              >
                <Text style={styles.paxBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          {/* Highlights */}
          <Text style={styles.sectionHeader}>Highlights</Text>
          {tour.Highlights.map((hl, idx) => (
            <View key={idx} style={styles.highlightRow}>
              <Text style={styles.sparkle}>✨</Text>
              <Text style={styles.highlightText}>{hl}</Text>
            </View>
          ))}

          {/* Itinerary Timeline */}
          <Text style={styles.sectionHeader}>Itinerary Schedule</Text>
          {tour.Itinerary.map((step, idx) => (
            <View key={idx} style={styles.timelineStep}>
              <View style={styles.dot} />
              <View style={styles.timelineContent}>
                <Text style={styles.timeSlot}>{step.TimeSlot}</Text>
                <Text style={styles.stepTitle}>{step.Title}</Text>
                <Text style={styles.stepDesc}>{step.Description}</Text>
              </View>
            </View>
          ))}

          {/* Inclusions */}
          <Text style={styles.sectionHeader}>What's Included</Text>
          {tour.Inclusions.map((inc, idx) => (
            <View key={idx} style={styles.incRow}>
              <Ionicons name="checkmark" size={14} color="#10b981" />
              <Text style={styles.incText}>{inc}</Text>
            </View>
          ))}

          {/* Meeting Point & Cancellation */}
          <Text style={styles.sectionHeader}>Meeting & Policy</Text>
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>📍 Meeting Point:</Text>
            <Text style={styles.infoContent}>{tour.MeetingPoint}</Text>
          </View>
          <View style={[styles.infoBox, { marginTop: 8 }]}>
            <Text style={styles.infoTitle}>🛡️ Cancellation:</Text>
            <Text style={styles.infoContent}>{tour.CancellationPolicy}</Text>
          </View>

          {/* Booking Inputs */}
          <Text style={styles.sectionHeader}>Guest Details</Text>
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

      {/* Bottom Sticky Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>Total ({paxCount} Pax)</Text>
          <Text style={styles.bottomBarPrice}>{tour.Currency || (tour as any).currency || "₹"} {Number(totalPrice ?? 0).toLocaleString()}</Text>
        </View>
        <Pressable style={[styles.bottomBarBtn, { backgroundColor: primary }]} onPress={handleBook}>
          <Text style={styles.bottomBarBtnText}>Book Now</Text>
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
  highlightRow: { flexDirection: "row", gap: 8, marginBottom: 8, backgroundColor: "#fff", padding: 10, borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  sparkle: { fontSize: 14 },
  highlightText: { fontSize: 12, color: "#334155", flex: 1, fontWeight: "500" },
  timelineStep: { flexDirection: "row", gap: 12, marginBottom: 14, borderLeftWidth: 2, borderColor: "#3b82f6", paddingLeft: 12, marginLeft: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#3b82f6", position: "absolute", left: -5, top: 2 },
  timelineContent: { flex: 1 },
  timeSlot: { fontSize: 10, fontWeight: "bold", color: "#3b82f6", textTransform: "uppercase" },
  stepTitle: { fontSize: 13, fontWeight: "bold", color: "#0f172a", marginTop: 2 },
  stepDesc: { fontSize: 11, color: "#64748b", marginTop: 2 },
  incRow: { flexDirection: "row", gap: 8, alignItems: "center", marginBottom: 6 },
  incText: { fontSize: 12, color: "#334155" },
  infoBox: { backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  infoTitle: { fontSize: 12, fontWeight: "bold", color: "#0f172a", marginBottom: 2 },
  infoContent: { fontSize: 11, color: "#64748b" },
  formCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  inputLabel: { fontSize: 11, fontWeight: "bold", color: "#475569", textTransform: "uppercase", marginBottom: 4 },
  textInput: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 12, color: "#0f172a" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bottomBarLabel: { fontSize: 12, fontWeight: "bold", color: "#475569" },
  bottomBarPrice: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  bottomBarBtn: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  bottomBarBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});

