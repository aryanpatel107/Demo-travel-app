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
import { getPackageById, getPackages, createRealBooking } from "@/lib/moduleDataService";
import type { PackageDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobilePackageDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice } = useLocalization();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [relatedPackages, setRelatedPackages] = useState<PackageDetail[]>([]);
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

    getPackages(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedPackages(all.filter((p) => (p.Id || p.id) !== id).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const totalPrice = Number(pkg?.Price ?? (pkg as any)?.price ?? 0) * paxCount;

  const handleBook = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/packages/${id}` as never);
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
        moduleType: "PACKAGE",
        itemId: pkg?.Id || id,
        itemTitle: pkg?.Title || "Holiday Package",
        itemSubtitle: `${paxCount} Travelers • ${pkg?.DurationDays || 5} Days`,
        itemImage: pkg?.Images[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 7).toISOString().split("T")[0],
        optionName: `${pkg?.DurationDays || 5} Days Handcrafted Package`,
        guestsCount: paxCount,
        adultsCount: paxCount,
        clientEstimatedPrice: Number(totalPrice),
        currency: pkg?.Currency || (brandKey === "travelpro" ? "USD" : "INR"),
        bookingDetailsJson: JSON.stringify({ destinations: pkg?.Destinations, duration: pkg?.DurationDays }),
      });

      const fallbackRef = brandKey === "travelpro" ? "TGA-PKG-CONFIRMED" : "GT-PKG-CONFIRMED";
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

  const pkgImages = pkg?.Images && pkg.Images.length > 0 ? pkg.Images : ["https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80"];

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
          <Image source={{ uri: pkgImages[activeImageIndex] || pkgImages[0] }} style={styles.heroImage} contentFit="cover" transition={200} />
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
                image: pkgImages[0] || "",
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

        {pkgImages.length > 1 && (
          <View style={styles.thumbStrip}>
            {pkgImages.map((img, idx) => (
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
          {pkg.HotelsIncluded && pkg.HotelsIncluded.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Hotels Included</Text>
              <View style={styles.hotelsWrap}>
                {pkg.HotelsIncluded.map((hotelName, idx) => (
                  <View key={idx} style={styles.hotelChip}>
                    <Text style={styles.hotelChipText}>🏨 {hotelName}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Day-Wise Itinerary */}
          {pkg.DayWiseItinerary && pkg.DayWiseItinerary.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Day-Wise Itinerary</Text>
              {pkg.DayWiseItinerary.map((day) => (
                <View key={day.Day} style={styles.dayCard}>
                  <View style={styles.dayHeader}>
                    <View style={[styles.dayBadge, { backgroundColor: primary }]}>
                      <Text style={styles.dayBadgeText}>Day {day.Day}</Text>
                    </View>
                    <Text style={styles.dayMeta}>🍽️ {day.Meals || "Breakfast"} • 🏨 {day.Hotel || "Included"}</Text>
                  </View>
                  <Text style={styles.dayTitle}>{day.Title}</Text>
                  <Text style={styles.dayDesc}>{day.Description}</Text>
                </View>
              ))}
            </>
          )}

          {/* Inclusions */}
          {pkg.Inclusions && pkg.Inclusions.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Package Inclusions</Text>
              {pkg.Inclusions.map((inc, idx) => (
                <View key={idx} style={styles.incRow}>
                  <Ionicons name="checkmark" size={14} color="#10b981" />
                  <Text style={styles.incText}>{inc}</Text>
                </View>
              ))}
            </>
          )}

          {/* Guest Booking Details */}
          <Text style={styles.sectionHeader}>Lead Traveler Information</Text>

          {!isAuthenticated && (
            <View style={styles.loginBanner}>
              <Text style={styles.loginBannerIcon}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginBannerTitle}>Login Required</Text>
                <Text style={styles.loginBannerDesc}>
                  Please log in to your {branding.name || "account"} to book this holiday package.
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

          {/* Related Packages Section */}
          {relatedPackages.length > 0 && (
            <View style={{ marginTop: 24, marginBottom: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: "900", color: "#0F172A", marginBottom: 12 }}>
                Similar Holiday Packages
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
                {relatedPackages.map((relPkg) => {
                  const rId = relPkg.Id;
                  const rTitle = relPkg.Title || "Package";
                  const rPrice = Number(relPkg.Price || 0);
                  const rImg = (relPkg.Images || [])[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80";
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
                      onPress={() => router.push(`/packages/${rId}` as never)}
                    >
                      <Image source={{ uri: rImg }} style={{ width: "100%", height: 120 }} contentFit="cover" />
                      <View style={{ padding: 10 }}>
                        <Text style={{ fontSize: 13, fontWeight: "800", color: "#0F172A" }} numberOfLines={1}>
                          {rTitle}
                        </Text>
                        <Text style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                          ⏳ {relPkg.DurationDays || 5}D/{relPkg.DurationNights || 4}N • {relPkg.Badge || "Tour"}
                        </Text>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                          <Text style={{ fontSize: 13, fontWeight: "900", color: "#2563EB" }}>
                            {formatPrice(rPrice, relPkg.Currency || "INR")}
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
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm & Book Package"}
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

