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
import { getHotelById, getHotels, createRealBooking } from "@/lib/moduleDataService";
import type { HotelDetail, RoomType } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileHotelDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice, currency } = useLocalization();

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [relatedHotels, setRelatedHotels] = useState<HotelDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState((user as any)?.phone || "");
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
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getHotelById(id)
      .then((data) => {
        if (isMounted) {
          setHotel(data);
          if (data && data.RoomTypes.length > 0) {
            setSelectedRoom(data.RoomTypes[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getHotels(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedHotels(all.filter((h) => (h.Id || h.id) !== id).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const handleBook = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/hotels/${id}` as never);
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
      const roomPrice = selectedRoom?.PricePerNight || hotel?.PriceFrom || 6800;
      const saved = await createRealBooking({
        moduleType: "HOTEL",
        itemId: hotel?.Id || id,
        itemTitle: hotel?.Name || "Hotel Reservation",
        itemSubtitle: selectedRoom?.Name || "Standard Room",
        itemImage: hotel?.Images[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
        endDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
        optionName: selectedRoom?.Name || "Standard Room",
        guestsCount: (selectedRoom as any)?.MaxGuests || (selectedRoom as any)?.Capacity || 2,
        clientEstimatedPrice: Number(roomPrice),
        currency: hotel?.Currency || (brandKey === "travelpro" ? "USD" : "INR"),
        bookingDetailsJson: JSON.stringify({ city: hotel?.City, address: hotel?.Address }),
      });

      const fallbackRef = brandKey === "travelpro" ? "TGA-HTL-CONFIRMED" : "GT-HTL-CONFIRMED";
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
        <Text style={styles.loadingText}>Loading hotel details...</Text>
      </View>
    );
  }

  if (!hotel) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Hotel Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const hotelImages = hotel?.Images && hotel.Images.length > 0 ? hotel.Images : ["https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Gallery */}
        <View style={styles.heroWrapper}>
          <Image
            source={{ uri: hotelImages[activeImageIndex] || hotelImages[0] }}
            style={styles.heroImage}
            contentFit="cover"
            transition={300}
          />
          <Pressable
            style={[styles.backIconBtn, { top: insets.top + 10 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: hotel.Id,
                type: "hotel",
                title: hotel.Name,
                subtitle: `${hotel.PropertyCategory} in ${hotel.City}`,
                image: hotelImages[0] || "",
                price: hotel.PriceFrom,
                rating: hotel.Rating,
                link: `/hotels/${hotel.Id}`,
                location: `${hotel.City}, ${hotel.Country}`,
              });
            }}
          >
            <Ionicons
              name={isWishlisted(hotel.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(hotel.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
          <View style={styles.heroBadgeRow}>
            {hotel.StarRating ? (
              <View style={styles.starBadge}>
                <Text style={styles.starBadgeText}>{hotel.StarRating}</Text>
              </View>
            ) : null}
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(hotel.Rating ?? (hotel as any).rating ?? 4.8).toFixed(1)} ({hotel.ReviewsCount ?? (hotel as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

        {hotelImages.length > 1 && (
          <View style={styles.thumbStrip}>
            {hotelImages.map((img, idx) => (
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

        {/* Content Body */}
        <View style={styles.body}>
          <Text style={styles.categoryText}>{hotel.PropertyCategory} • {hotel.Badge || "Verified"}</Text>
          <Text style={styles.hotelName}>{hotel.Name}</Text>
          <Text style={styles.locationText}>
            <Ionicons name="location-outline" size={14} color="#64748b" /> {hotel.Address}, {hotel.City}
          </Text>

          {/* Pricing Overview */}
          <View style={styles.priceCard}>
            <View>
              <Text style={styles.priceLabel}>Price from</Text>
              <Text style={styles.priceValue}>
                {hotel.Currency || (hotel as any).currency || "₹"} {Number(hotel.PriceFrom ?? (hotel as any).priceFrom ?? 0).toLocaleString()}
                <Text style={styles.priceUnit}> / night</Text>
              </Text>
            </View>
            {(hotel.CheckInTime || hotel.CheckOutTime) && (
              <View style={styles.checkInOutBox}>
                {hotel.CheckInTime ? <Text style={styles.checkInOutText}>In: {hotel.CheckInTime}</Text> : null}
                {hotel.CheckOutTime ? <Text style={styles.checkInOutText}>Out: {hotel.CheckOutTime}</Text> : null}
              </View>
            )}
          </View>

          {/* Description */}
          {hotel.Description ? (
            <>
              <Text style={styles.sectionHeader}>Overview</Text>
              <Text style={styles.descriptionText}>{hotel.Description}</Text>
            </>
          ) : null}

          {/* Amenities */}
          {hotel.Amenities && hotel.Amenities.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Amenities</Text>
              <View style={styles.amenitiesWrap}>
                {hotel.Amenities.map((amenity, idx) => (
                  <View key={idx} style={styles.amenityChip}>
                    <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                    <Text style={styles.amenityText}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Room Types */}
          {hotel.RoomTypes && hotel.RoomTypes.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Select Room Type</Text>
              {hotel.RoomTypes.map((room) => {
                const isSelected = selectedRoom?.Name === room.Name;
                return (
                  <Pressable
                    key={room.Name}
                    style={[
                      styles.roomCard,
                      isSelected && { borderColor: primary, borderWidth: 2, backgroundColor: "#f0fdfa" },
                    ]}
                    onPress={() => setSelectedRoom(room)}
                  >
                    <Image source={{ uri: room.ImageUrl || hotelImages[0] }} style={styles.roomImage} />
                    <View style={styles.roomInfo}>
                      <Text style={styles.roomTitle}>{room.Name}</Text>
                      <Text style={styles.roomSub}>{room.Occupancy} • {room.Bedding}</Text>
                      <Text style={styles.roomPrice}>
                        {room.Currency || hotel.Currency || "₹"} {Number(room.PricePerNight ?? (room as any).pricePerNight ?? 0).toLocaleString()}{" "}
                        <Text style={styles.priceUnit}>/ night</Text>
                      </Text>
                      {room.CancellationRule ? <Text style={styles.cancellationText}>✓ {room.CancellationRule}</Text> : null}
                    </View>
                  </Pressable>
                );
              })}
            </>
          )}

          {/* Policies */}
          {hotel.Policies && hotel.Policies.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Hotel Policies</Text>
              {hotel.Policies.map((pol, idx) => (
                <View key={idx} style={styles.policyRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.policyText}>{pol}</Text>
                </View>
              ))}
            </>
          )}

          {/* Reviews */}
          {hotel.Reviews && hotel.Reviews.length > 0 && (
            <>
              <Text style={styles.sectionHeader}>Guest Reviews ({hotel.ReviewsCount})</Text>
              {hotel.Reviews.map((rev, idx) => (
                <View key={idx} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewAuthor}>{rev.AuthorName} ({rev.AuthorLocation})</Text>
                    <Text style={styles.reviewStars}>{"★".repeat(rev.Rating)}</Text>
                  </View>
                  <Text style={styles.reviewTitle}>{rev.Title}</Text>
                  <Text style={styles.reviewComment}>{rev.Comment}</Text>
                </View>
              ))}
            </>
          )}

          {/* Quick Booking Form */}
          <Text style={styles.sectionHeader}>Guest Booking Information</Text>

          {!isAuthenticated && (
            <View style={styles.loginBanner}>
              <Text style={styles.loginBannerIcon}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginBannerTitle}>Login Required</Text>
                <Text style={styles.loginBannerDesc}>
                  Please log in to your {branding.name || "account"} to book this hotel stay.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Full Name as per Passport"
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

          {/* Related Hotels Section */}
          {relatedHotels.length > 0 && (
            <View style={{ marginTop: 24, marginBottom: 20 }}>
              <Text style={{ fontSize: 16, fontWeight: "900", color: "#0F172A", marginBottom: 12 }}>
                Similar Hotels & Resorts
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
                {relatedHotels.map((relHotel) => {
                  const rId = relHotel.Id;
                  const rName = relHotel.Name || "Hotel";
                  const rPrice = Number(relHotel.PriceFrom || 0);
                  const rImg = (relHotel.Images || [])[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80";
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
                      onPress={() => router.push(`/hotels/${rId}` as never)}
                    >
                      <Image source={{ uri: rImg }} style={{ width: "100%", height: 120 }} contentFit="cover" />
                      <View style={{ padding: 10 }}>
                        <Text style={{ fontSize: 13, fontWeight: "800", color: "#0F172A" }} numberOfLines={1}>
                          {rName}
                        </Text>
                        <Text style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                          {relHotel.StarRating || "4★"} • 📍 {relHotel.City || "Dubai"}
                        </Text>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                          <Text style={{ fontSize: 13, fontWeight: "900", color: "#2563EB" }}>
                            {formatPrice(rPrice, relHotel.Currency || "INR")}/nt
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
          <Text style={styles.bottomBarLabel}>{selectedRoom?.Name || "Standard"}</Text>
          <Text style={styles.bottomBarPrice}>
            {formatPrice(selectedRoom?.PricePerNight || hotel.PriceFrom || 0, selectedRoom?.Currency || hotel.Currency || "INR")}
          </Text>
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
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm Booking"}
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
            <Text style={styles.successModalTitle}>Hotel Booking Confirmed!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your reservation has been confirmed and stored in database. Your official voucher is ready in My Bookings.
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
  heroWrapper: { width: "100%", height: 260, position: "relative" },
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
  starBadge: { backgroundColor: "rgba(0,0,0,0.75)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  starBadgeText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  ratingBadge: { backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontWeight: "bold", fontSize: 12, color: "#0f172a" },
  body: { padding: 16 },
  categoryText: { fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" },
  hotelName: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  locationText: { fontSize: 13, color: "#64748b", marginTop: 4 },
  priceCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: "#e2e8f0" },
  priceLabel: { fontSize: 11, color: "#94a3b8", textTransform: "uppercase", fontWeight: "bold" },
  priceValue: { fontSize: 20, fontWeight: "900", color: "#0f172a" },
  priceUnit: { fontSize: 12, fontWeight: "normal", color: "#64748b" },
  checkInOutBox: { alignItems: "flex-end" },
  checkInOutText: { fontSize: 11, fontWeight: "600", color: "#475569" },
  sectionHeader: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginTop: 24, marginBottom: 10 },
  descriptionText: { fontSize: 13, color: "#475569", lineHeight: 20 },
  amenitiesWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  amenityText: { fontSize: 12, color: "#334155", fontWeight: "500" },
  roomCard: { backgroundColor: "#fff", borderRadius: 16, padding: 12, flexDirection: "row", gap: 12, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  roomImage: { width: 90, height: 90, borderRadius: 12 },
  roomInfo: { flex: 1, justifyContent: "center" },
  roomTitle: { fontSize: 14, fontWeight: "bold", color: "#0f172a" },
  roomSub: { fontSize: 11, color: "#64748b", marginTop: 2 },
  roomPrice: { fontSize: 15, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  cancellationText: { fontSize: 11, color: "#10b981", fontWeight: "bold", marginTop: 2 },
  policyRow: { flexDirection: "row", gap: 6, marginBottom: 6 },
  bullet: { color: "#3b82f6", fontWeight: "bold" },
  policyText: { fontSize: 12, color: "#475569", flex: 1 },
  reviewCard: { backgroundColor: "#fff", borderRadius: 14, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  reviewHeader: { flexDirection: "row", justifyContent: "space-between" },
  reviewAuthor: { fontSize: 12, fontWeight: "bold", color: "#0f172a" },
  reviewStars: { color: "#f59e0b", fontSize: 12 },
  reviewTitle: { fontSize: 12, fontWeight: "bold", color: "#1e293b", marginTop: 4 },
  reviewComment: { fontSize: 11, color: "#64748b", marginTop: 2 },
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

