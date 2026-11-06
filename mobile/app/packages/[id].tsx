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
  Modal,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { useLocalization } from "@/contexts/LocalizationContext";
import { getPackageById, createRealBooking } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobilePackageDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice } = useLocalization();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [paxCount, setPaxCount] = useState(2);
  const [leadName, setLeadName] = useState(user?.name || "");
  const [leadEmail, setLeadEmail] = useState(user?.email || "");
  const [leadPhone, setLeadPhone] = useState("+91 98750 95616");
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedBookingRef, setSavedBookingRef] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (user?.name && !leadName) {
      setLeadName(user.name);
    }
    if (user?.email && !leadEmail) {
      setLeadEmail(user.email);
    }
  }, [user]);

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

  const totalPrice = Number(pkg?.Price ?? (pkg as any)?.price ?? 0) * paxCount;

  const handleBook = async () => {
    const finalName = leadName.trim() || user?.name?.trim() || "Aryan Patel";
    const finalEmail = (leadEmail.trim() || user?.email?.trim() || "aryanpatel769894@gmail.com").toLowerCase();
    const finalPhone = leadPhone.trim() || "+91 98750 95616";

    if (!finalName || !finalEmail || !finalPhone) {
      Alert.alert("Details Required", "Please enter traveler name, valid email, and contact phone number.");
      return;
    }

    setBookingLoading(true);
    try {
      const saved = await createRealBooking({
        moduleType: "PACKAGE",
        itemId: pkg?.Id || id,
        itemTitle: pkg?.Title || "Holiday Package",
        itemSubtitle: `${paxCount} Travelers • ${pkg?.DurationDays || 5} Days`,
        itemImage: pkg?.Images[0] || "",
        brandId: "wanderly",
        userId: user?.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0],
        optionName: `${pkg?.DurationDays || 5} Days Handcrafted Package`,
        guestsCount: paxCount,
        adultsCount: paxCount,
        clientEstimatedPrice: Number(totalPrice),
        currency: pkg?.Currency || "INR",
        bookingDetailsJson: JSON.stringify({ destinations: pkg?.Destinations, duration: pkg?.DurationDays }),
      });

      const ref = saved.bookingReference || saved.BookingReference || saved.id || "GT-PKG-CONFIRMED";
      setSavedBookingRef(ref);
      showToast(`Booking confirmed! Ref: ${ref}`, "success");
      setSuccessModalVisible(true);
    } catch (err: any) {
      Alert.alert("Booking Notice", err?.message || "Could not complete booking request.");
    } finally {
      setBookingLoading(false);
    }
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

          {!isAuthenticated && (
            <Pressable
              style={styles.guestLoginPrompt}
              onPress={() => router.push(`/login?returnUrl=/packages/${id}` as never)}
            >
              <Ionicons name="lock-closed" size={16} color="#0284C7" />
              <Text style={styles.guestLoginPromptText}>
                Please sign in to confirm package booking & link to your Gujju Tours account
              </Text>
            </Pressable>
          )}

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Aryan Patel"
              value={leadName}
              onChangeText={setLeadName}
            />

            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.textInput}
              placeholder="aryanpatel769894@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={leadEmail}
              onChangeText={setLeadEmail}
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
          <Text style={styles.bottomBarPrice}>{formatPrice(totalPrice, pkg.Currency || "INR")}</Text>
        </View>
        <Pressable
          style={[styles.bottomBarBtn, { backgroundColor: primary }, bookingLoading && { opacity: 0.7 }]}
          onPress={handleBook}
          disabled={bookingLoading}
        >
          {bookingLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.bottomBarBtnText}>
              Confirm & Book Package
            </Text>
          )}
        </Pressable>
      </View>

      {/* Booking Success Modal */}
      <Modal visible={successModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.successModalCard}>
            <View style={styles.successCheckCircle}>
              <Ionicons name="checkmark" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.successModalTitle}>Holiday Package Confirmed!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your holiday reservation has been saved to the database. Access your detailed travel itinerary and voucher in My Bookings.
            </Text>
            <View style={styles.successModalActions}>
              <Pressable
                style={[styles.primaryModalBtn, { backgroundColor: primary }]}
                onPress={() => {
                  setSuccessModalVisible(false);
                  router.push("/(tabs)/trips" as never);
                }}
              >
                <Text style={styles.primaryModalBtnText}>View in My Bookings</Text>
              </Pressable>
              <Pressable
                style={styles.secondaryModalBtn}
                onPress={() => {
                  setSuccessModalVisible(false);
                  router.back();
                }}
              >
                <Text style={styles.secondaryModalBtnText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  guestLoginPrompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0F9FF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  guestLoginPromptText: {
    fontSize: 12,
    color: "#0369A1",
    fontWeight: "700",
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  successModalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    gap: 10,
  },
  successCheckCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#22C55E",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  successModalTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },
  successModalRef: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0284C7",
  },
  successModalDesc: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 18,
  },
  successModalActions: {
    width: "100%",
    gap: 8,
    marginTop: 8,
  },
  primaryModalBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryModalBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryModalBtn: {
    paddingVertical: 10,
    alignItems: "center",
  },
  secondaryModalBtnText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "700",
  },
});

