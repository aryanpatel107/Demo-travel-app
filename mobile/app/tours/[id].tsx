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
  Platform,
  KeyboardAvoidingView,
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
import { getTourById, getTours, createRealBooking } from "@/lib/moduleDataService";
import type { TourDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileTourDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice, currency } = useLocalization();

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [relatedTours, setRelatedTours] = useState<TourDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [paxCount, setPaxCount] = useState(2);
  const [leadName, setLeadName] = useState(user?.name || "");
  const [leadEmail, setLeadEmail] = useState(user?.email || "");
  const [leadPhone, setLeadPhone] = useState((user as any)?.phone || "");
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

    getTours(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedTours(all.filter((t) => (t.Id || t.id) !== id).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const unitPrice = tour?.Price || 1499;
  const totalPrice = unitPrice * paxCount;

  const handleBook = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/tours/${id}` as never);
      return;
    }

    const finalName = leadName.trim() || user.name || "";
    const finalEmail = (leadEmail.trim() || user.email || "").toLowerCase();
    const finalPhone = leadPhone.trim() || (user as any).phone || "";

    if (!finalName || !finalEmail || !finalPhone) {
      Alert.alert("Details Required", "Please enter traveler name, valid email, and contact phone number.");
      return;
    }

    setBookingLoading(true);
    try {
      const saved = await createRealBooking({
        moduleType: "TOUR",
        itemId: tour?.Id || id,
        itemTitle: tour?.Title || "Tour Experience",
        itemSubtitle: `${paxCount} Travelers • ${tour?.Duration || "Full Day"}`,
        itemImage: tour?.Images[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0],
        optionName: `${paxCount} Travelers Slot`,
        guestsCount: paxCount,
        adultsCount: paxCount,
        clientEstimatedPrice: Number(totalPrice),
        currency: tour?.Currency || (brandKey === "travelpro" ? "USD" : "INR"),
        bookingDetailsJson: JSON.stringify({ city: tour?.City, duration: tour?.Duration }),
      });

      const fallbackRef = brandKey === "travelpro" ? "TGA-TOU-CONFIRMED" : "GT-TOU-CONFIRMED";
      const ref = saved.bookingReference || saved.BookingReference || saved.id || fallbackRef;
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

  const tourImages = tour?.Images && tour.Images.length > 0 ? tour.Images : ["https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80"];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroWrapper}>
          <Image source={{ uri: tourImages[activeImageIndex] || tourImages[0] }} style={styles.heroImage} contentFit="cover" transition={200} />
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
                image: tourImages[0] || "",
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
            {tour.Duration ? (
              <View style={styles.durationBadge}>
                <Text style={styles.durationBadgeText}>⏱ {tour.Duration}</Text>
              </View>
            ) : null}
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(tour.Rating ?? (tour as any).rating ?? 4.9).toFixed(1)} ({tour.ReviewsCount ?? (tour as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

        {tourImages.length > 1 && (
          <View style={styles.thumbStrip}>
            {tourImages.map((img, idx) => (
              <Pressable
                key={idx}
                onPress={() => setActiveImageIndex(idx)}
                style={[
                  styles.thumbBox,
                  activeImageIndex === idx && { borderColor: primary, borderWidth: 2 }
                ]}
              >
                <Image source={{ uri: img }} style={styles.thumbImage} contentFit="cover" />
              </Pressable>
            ))}
          </View>
        )}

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
          {tour.Highlights && tour.Highlights.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Highlights</Text>
              {tour.Highlights.map((hl, idx) => (
                <View key={idx} style={styles.highlightRow}>
                  <Text style={styles.sparkle}>✨</Text>
                  <Text style={styles.highlightText}>{hl}</Text>
                </View>
              ))}
            </>
          )}

          {/* Itinerary Timeline */}
          {tour.Itinerary && tour.Itinerary.length > 0 && (
            <>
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
            </>
          )}

          {/* Inclusions */}
          {tour.Inclusions && tour.Inclusions.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>What's Included</Text>
              {tour.Inclusions.map((inc, idx) => (
                <View key={idx} style={styles.incRow}>
                  <Ionicons name="checkmark" size={14} color="#10b981" />
                  <Text style={styles.incText}>{inc}</Text>
                </View>
              ))}
            </>
          )}

          {/* Meeting Point & Cancellation */}
          {(tour.MeetingPoint || tour.CancellationPolicy) && (
            <>
              <Text style={styles.sectionHeader}>Meeting & Policy</Text>
              {tour.MeetingPoint ? (
                <View style={styles.infoBox}>
                  <Text style={styles.infoTitle}>📍 Meeting Point:</Text>
                  <Text style={styles.infoContent}>{tour.MeetingPoint}</Text>
                </View>
              ) : null}
              {tour.CancellationPolicy ? (
                <View style={[styles.infoBox, { marginTop: 8 }]}>
                  <Text style={styles.infoTitle}>🛡️ Cancellation:</Text>
                  <Text style={styles.infoContent}>{tour.CancellationPolicy}</Text>
                </View>
              ) : null}
            </>
          )}

          {/* Booking Inputs */}
          <Text style={styles.sectionHeader}>Guest Details</Text>

          {!isAuthenticated && (
            <View style={styles.loginBanner}>
              <Text style={styles.loginBannerIcon}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginBannerTitle}>Login Required</Text>
                <Text style={styles.loginBannerDesc}>
                  Please log in to your {branding.name || "account"} to book this tour experience.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Full Name as per Passport"
              value={leadName}
              onChangeText={setLeadName}
            />

            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.textInput}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={leadEmail}
              onChangeText={setLeadEmail}
            />

            <Text style={styles.inputLabel}>WhatsApp Phone</Text>
            <TextInput
              style={styles.textInput}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              value={leadPhone}
              onChangeText={setLeadPhone}
            />
          </View>

          {/* Related Tours Section */}
          {relatedTours.length > 0 && (
            <View style={{ marginTop: 24, marginBottom: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: "900", color: "#0F172A", marginBottom: 12 }}>
                Similar Tours & Activities
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
                {relatedTours.map((relTour) => {
                  const rId = relTour.Id;
                  const rTitle = relTour.Title || "Tour";
                  const rPrice = Number(relTour.Price || 0);
                  const rImg = (relTour.Images || [])[0] || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80";
                  return (
                    <Pressable
                      key={rId}
                      style={{
                        width: 220,
                        backgroundColor: "#FFFFFF",
                        borderRadius: 16,
                        overflow: "hidden",
                        borderWidth: 1,
                        borderColor: "#E2E8F0",
                      }}
                      onPress={() => router.push(`/tours/${rId}` as never)}
                    >
                      <Image source={{ uri: rImg }} style={{ width: "100%", height: 120 }} contentFit="cover" />
                      <View style={{ padding: 10 }}>
                        <Text style={{ fontSize: 13, fontWeight: "800", color: "#0F172A" }} numberOfLines={1}>
                          {rTitle}
                        </Text>
                        <Text style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                          {relTour.Category || "Tour"} • ⏳ {relTour.Duration || "Full Day"}
                        </Text>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                          <Text style={{ fontSize: 13, fontWeight: "900", color: "#0D9488" }}>
                            {formatPrice(rPrice, relTour.Currency || "INR")}
                          </Text>
                          <Text style={{ fontSize: 11, fontWeight: "700", color: primary }}>
                            View →
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sticky Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>Total ({paxCount} Pax)</Text>
          <Text style={styles.bottomBarPrice}>{formatPrice(totalPrice, tour.Currency || "INR")}</Text>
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
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm & Get Tickets"}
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
            <Text style={styles.successModalTitle}>Tour Booked Successfully!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your activity tickets are confirmed and stored in database. View your official voucher anytime in My Bookings.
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
    </KeyboardAvoidingView>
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
  thumbStrip: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
  },
  thumbBox: {
    width: 68,
    height: 48,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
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
  loginBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    gap: 10,
  },
  loginBannerIcon: {
    fontSize: 18,
    lineHeight: 22,
  },
  loginBannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#92400E",
  },
  loginBannerDesc: {
    fontSize: 11,
    color: "#B45309",
    marginTop: 2,
    lineHeight: 15,
  },
});

