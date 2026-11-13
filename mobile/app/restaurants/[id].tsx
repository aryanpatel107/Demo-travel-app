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
import { getRestaurantById, getRestaurants, createRealBooking } from "@/lib/moduleDataService";
import type { RestaurantDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileRestaurantDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice } = useLocalization();

  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [relatedRestaurants, setRelatedRestaurants] = useState<RestaurantDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState((user as any)?.phone || "");
  const [partySize, setPartySize] = useState("2 Diners");
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedBookingRef, setSavedBookingRef] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (user?.name && !guestName) {
      setGuestName(user.name);
    }
    if (user?.email && !guestEmail) {
      setGuestEmail(user.email);
    }
    if ((user as any)?.phone && !guestPhone) {
      setGuestPhone((user as any).phone);
    }
  }, [user]);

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

    getRestaurants(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedRestaurants(all.filter((r) => (r.Id || r.id) !== id).slice(0, 4));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const handleReserve = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/restaurants/${id}` as never);
      return;
    }

    const finalName = guestName.trim() || user.name || "";
    const finalEmail = (guestEmail.trim() || user.email || "").toLowerCase();
    const finalPhone = guestPhone.trim() || (user as any).phone || "";

    if (!finalName || !finalEmail || !finalPhone) {
      Alert.alert("Details Required", "Please enter guest name, valid email, and contact phone number.");
      return;
    }

    setBookingLoading(true);
    try {
      const saved = await createRealBooking({
        moduleType: "RESTAURANT",
        itemId: restaurant?.Id || id,
        itemTitle: restaurant?.Name || "Restaurant Table Reservation",
        itemSubtitle: `${partySize} • 100% Pure Veg & Jain Friendly`,
        itemImage: restaurant?.Images[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 1).toISOString().split("T")[0],
        optionName: `Table for ${partySize}`,
        guestsCount: 2,
        clientEstimatedPrice: 0,
        currency: "INR",
        bookingDetailsJson: JSON.stringify({ city: restaurant?.City, cuisine: (restaurant as any)?.CuisineType || (restaurant as any)?.Cuisine }),
      });

      const ref = saved.bookingReference || saved.BookingReference || saved.id || "GT-RES-CONFIRMED";
      setSavedBookingRef(ref);
      showToast(`Table reserved! Ref: ${ref}`, "success");
      setSuccessModalVisible(true);
    } catch (err: any) {
      Alert.alert("Reservation Notice", err?.message || "Could not complete reservation request.");
    } finally {
      setBookingLoading(false);
    }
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroWrapper}>
            <Image
              source={{ uri: (restaurant.Images && restaurant.Images[activeImageIdx]) || restaurant.Images[0] }}
              style={styles.heroImage}
              contentFit="cover"
            />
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

          {restaurant.Images && restaurant.Images.length > 1 && (
            <View style={styles.thumbnailRow}>
              {restaurant.Images.map((img, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => setActiveImageIdx(idx)}
                  style={[
                    styles.thumbnailBtn,
                    activeImageIdx === idx && { borderColor: primary, borderWidth: 2 },
                  ]}
                >
                  <Image source={{ uri: img }} style={styles.thumbnailImg} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.body}>
            <Text style={styles.categoryText}>{restaurant.PriceLevel} • {restaurant.Cuisine}</Text>
            <Text style={styles.title}>{restaurant.Name}</Text>
            <Text style={styles.locationText}>
              <Ionicons name="location-outline" size={14} color="#64748b" /> {restaurant.Address}, {restaurant.City}
            </Text>
            <Text style={styles.hoursText}>🕒 Hours: {restaurant.OpeningHours}</Text>

            {/* Features */}
            {restaurant.Features && restaurant.Features.length > 0 && (
              <>
                <Text style={styles.sectionHeader}>Dietary Care & Features</Text>
                <View style={styles.featuresWrap}>
                  {restaurant.Features.map((f, idx) => (
                    <View key={idx} style={styles.featureChip}>
                      <Ionicons name="leaf" size={12} color="#10b981" />
                      <Text style={styles.featureText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Menu Highlights */}
            {restaurant.MenuHighlights && restaurant.MenuHighlights.length > 0 && (
              <>
                <Text style={styles.sectionHeader}>Chef's Special Dishes</Text>
                {restaurant.MenuHighlights.map((dish, idx) => (
                  <View key={idx} style={styles.dishRow}>
                    <Text style={styles.dishIcon}>🍲</Text>
                    <Text style={styles.dishText}>{dish}</Text>
                  </View>
                ))}
              </>
            )}

            {/* Table Reservation Form */}
            <Text style={styles.sectionHeader}>Table Reservation</Text>

            {!isAuthenticated && (
              <View style={styles.loginBanner}>
                <Text style={styles.loginBannerIcon}>🔒</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.loginBannerTitle}>Login Required</Text>
                  <Text style={styles.loginBannerDesc}>
                    Please log in to your {branding.name || "travel"} account to reserve a table at this restaurant.
                  </Text>
                </View>
              </View>
            )}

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
                placeholder="Full Name as per ID"
                value={guestName}
                onChangeText={setGuestName}
              />

              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.textInput}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={guestEmail}
                onChangeText={setGuestEmail}
              />

              <Text style={styles.inputLabel}>WhatsApp Phone</Text>
              <TextInput
                style={styles.textInput}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                value={guestPhone}
                onChangeText={setGuestPhone}
              />
            </View>

            {/* Related Restaurants Section (Dynamic from SQL Server) */}
            {relatedRestaurants.length > 0 && (
              <View style={styles.relatedSection}>
                <View style={styles.relatedHeaderRow}>
                  <Text style={styles.relatedSectionTitle}>Similar Dining Places</Text>
                  <Pressable onPress={() => router.push("/restaurants" as never)}>
                    <Text style={[styles.seeAllText, { color: primary }]}>View All</Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.relatedScrollContent}
                >
                  {relatedRestaurants.map((rel) => {
                    const relImg =
                      rel.Images?.[0] ||
                      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80";
                    const p2 = (rel as any).PriceForTwo ?? (rel as any).priceForTwo ?? 1200;

                    return (
                      <Pressable
                        key={rel.Id || rel.id}
                        style={styles.relatedCard}
                        onPress={() => router.push(`/restaurants/${rel.Id || rel.id}` as never)}
                      >
                        <Image source={{ uri: relImg }} style={styles.relatedCardImage} contentFit="cover" />
                        <View style={styles.relatedCardBody}>
                          <Text style={styles.relatedCardCity}>📍 {rel.City}</Text>
                          <Text style={styles.relatedCardTitle} numberOfLines={2}>
                            {rel.Name}
                          </Text>
                          <Text style={styles.relatedCardCuisine}>{rel.Cuisine}</Text>
                          <View style={styles.relatedCardPriceRow}>
                            <Text style={styles.relatedCardPriceLabel}>For Two</Text>
                            <Text style={styles.relatedCardPrice}>
                              ₹{p2.toLocaleString("en-IN")}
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
      </KeyboardAvoidingView>

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>Priority Table Booking</Text>
          <Text style={styles.bottomBarPrice}>Free Reservation</Text>
        </View>
        <Pressable
          style={[styles.bottomBarBtn, { backgroundColor: primary }, bookingLoading && { opacity: 0.7 }]}
          onPress={handleReserve}
          disabled={bookingLoading}
        >
          {bookingLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.bottomBarBtnText}>
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm Reservation"}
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
            <Text style={styles.successModalTitle}>Table Reserved!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your restaurant table reservation has been saved to the database. Access your confirmation pass in My Bookings.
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
  heroWrapper: { width: "100%", height: 230, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  thumbnailRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
  },
  thumbnailBtn: {
    width: 64,
    height: 48,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  thumbnailImg: {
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
  relatedSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  relatedHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  relatedSectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "800",
  },
  relatedScrollContent: {
    gap: 12,
    paddingRight: 16,
  },
  relatedCard: {
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  relatedCardImage: {
    width: "100%",
    height: 120,
    backgroundColor: "#F1F5F9",
  },
  relatedCardBody: {
    padding: 12,
  },
  relatedCardCity: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  relatedCardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 3,
    lineHeight: 17,
  },
  relatedCardCuisine: {
    fontSize: 11,
    color: "#475569",
    marginTop: 4,
    fontWeight: "600",
  },
  relatedCardPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  relatedCardPriceLabel: {
    fontSize: 10,
    color: "#64748B",
  },
  relatedCardPrice: {
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
  },
});

