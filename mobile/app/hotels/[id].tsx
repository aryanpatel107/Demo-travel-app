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
import { getHotelById, createRealBooking } from "@/lib/moduleDataService";
import type { HotelDetail, RoomType } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileHotelDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice, currency } = useLocalization();

  const [hotel, setHotel] = useState<HotelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState("+91 98750 95616");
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
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleBook = async () => {
    const finalName = guestName.trim() || user?.name?.trim() || "Aryan Patel";
    const finalEmail = (guestEmail.trim() || user?.email?.trim() || "aryanpatel769894@gmail.com").toLowerCase();
    const finalPhone = guestPhone.trim() || "+91 9875095616";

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
        brandId: "wanderly",
        userId: user?.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0],
        endDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
        optionName: selectedRoom?.Name || "Standard Room",
        guestsCount: (selectedRoom as any)?.MaxGuests || (selectedRoom as any)?.Capacity || 2,
        clientEstimatedPrice: Number(roomPrice),
        currency: hotel?.Currency || "INR",
        bookingDetailsJson: JSON.stringify({ city: hotel?.City, address: hotel?.Address }),
      });

      const ref = saved.bookingReference || saved.BookingReference || saved.id || "GT-HTL-CONFIRMED";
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

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        {/* Hero Gallery */}
        <View style={styles.heroWrapper}>
          <Image
            source={{ uri: hotel.Images[0] }}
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
                image: hotel.Images[0] || "",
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
            <View style={styles.starBadge}>
              <Text style={styles.starBadgeText}>{hotel.StarRating}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#f59e0b" />
              <Text style={styles.ratingText}>{Number(hotel.Rating ?? (hotel as any).rating ?? 4.8).toFixed(1)} ({hotel.ReviewsCount ?? (hotel as any).reviewsCount ?? 0})</Text>
            </View>
          </View>
        </View>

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
            <View style={styles.checkInOutBox}>
              <Text style={styles.checkInOutText}>In: {hotel.CheckInTime}</Text>
              <Text style={styles.checkInOutText}>Out: {hotel.CheckOutTime}</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.sectionHeader}>Overview</Text>
          <Text style={styles.descriptionText}>{hotel.Description}</Text>

          {/* Amenities */}
          <Text style={styles.sectionHeader}>Amenities</Text>
          <View style={styles.amenitiesWrap}>
            {hotel.Amenities.map((amenity, idx) => (
              <View key={idx} style={styles.amenityChip}>
                <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                <Text style={styles.amenityText}>{amenity}</Text>
              </View>
            ))}
          </View>

          {/* Room Types */}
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
                <Image source={{ uri: room.ImageUrl || hotel.Images[0] }} style={styles.roomImage} />
                <View style={styles.roomInfo}>
                  <Text style={styles.roomTitle}>{room.Name}</Text>
                  <Text style={styles.roomSub}>{room.Occupancy} • {room.Bedding}</Text>
                  <Text style={styles.roomPrice}>
                    {room.Currency || hotel.Currency || "₹"} {Number(room.PricePerNight ?? (room as any).pricePerNight ?? 0).toLocaleString()}{" "}
                    <Text style={styles.priceUnit}>/ night</Text>
                  </Text>
                  <Text style={styles.cancellationText}>✓ {room.CancellationRule}</Text>
                </View>
              </Pressable>
            );
          })}

          {/* Policies */}
          <Text style={styles.sectionHeader}>Hotel Policies</Text>
          {hotel.Policies.map((pol, idx) => (
            <View key={idx} style={styles.policyRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.policyText}>{pol}</Text>
            </View>
          ))}

          {/* Reviews */}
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

          {/* Quick Booking Form */}
          <Text style={styles.sectionHeader}>Guest Booking Information</Text>

          {!isAuthenticated && (
            <Pressable
              style={styles.guestLoginPrompt}
              onPress={() => router.push(`/login?returnUrl=/hotels/${id}` as never)}
            >
              <Ionicons name="lock-closed" size={16} color="#0284C7" />
              <Text style={styles.guestLoginPromptText}>
                Please sign in to confirm booking & link to your Gujju Tours account
              </Text>
            </Pressable>
          )}

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Aryan Patel"
              value={guestName}
              onChangeText={setGuestName}
            />

            <Text style={styles.inputLabel}>Email Address</Text>
            <TextInput
              style={styles.textInput}
              placeholder="aryanpatel769894@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={guestEmail}
              onChangeText={setGuestEmail}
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
              Confirm Booking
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
              Your reservation has been saved to the SQL Server database. Your official confirmation voucher is ready in My Bookings.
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
  heroWrapper: { width: "100%", height: 260, position: "relative" },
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
});

