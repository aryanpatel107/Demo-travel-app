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
import { getTransferById, getTransfers, createRealBooking } from "@/lib/moduleDataService";
import type { TransferDetail, TransferVehicle } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileTransferDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice } = useLocalization();

  const [transfer, setTransfer] = useState<TransferDetail | null>(null);
  const [relatedTransfers, setRelatedTransfers] = useState<TransferDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState<TransferVehicle | null>(null);
  const [leadName, setLeadName] = useState(user?.name || "");
  const [leadEmail, setLeadEmail] = useState(user?.email || "");
  const [leadPhone, setLeadPhone] = useState((user as any)?.phone || "");
  const [pickupDate, setPickupDate] = useState("2026-11-06");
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
    getTransferById(id)
      .then((data) => {
        if (isMounted) {
          setTransfer(data);
          if (data && data.VehicleTypes.length > 0) {
            setSelectedVehicle(data.VehicleTypes[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getTransfers(brandKey || "travelpro")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedTransfers(all.filter((t) => t.Id !== id).slice(0, 4));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const handleBook = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/transfers/${id}` as never);
      return;
    }

    const finalName = leadName.trim() || user.name || "";
    const finalEmail = (leadEmail.trim() || user.email || "").toLowerCase();
    const finalPhone = leadPhone.trim() || (user as any).phone || "";

    if (!finalName || !finalEmail || !finalPhone) {
      Alert.alert("Details Required", "Please enter passenger name, valid email, and contact phone number.");
      return;
    }

    setBookingLoading(true);
    try {
      const price = Number(selectedVehicle?.Price ?? (selectedVehicle as any)?.price ?? 3200);
      const saved = await createRealBooking({
        moduleType: "TRANSFER",
        itemId: transfer?.Id || id,
        itemTitle: transfer?.Title || "Airport Transfer Service",
        itemSubtitle: `${selectedVehicle?.VehicleModel || "Private Chauffeur"} • Pickup: ${pickupDate}`,
        itemImage: transfer?.Images[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: pickupDate,
        optionName: selectedVehicle?.VehicleModel || "Sedan / SUV",
        guestsCount: (selectedVehicle as any)?.CapacityLuggage ? 4 : 2,
        clientEstimatedPrice: price,
        currency: selectedVehicle?.Currency || (brandKey === "travelpro" ? "USD" : "INR"),
        bookingDetailsJson: JSON.stringify({ pickupPoint: (transfer as any)?.FromLocation, dropoffPoint: (transfer as any)?.ToLocation }),
      });

      const fallbackRef = brandKey === "travelpro" ? "TGA-TRF-CONFIRMED" : "GT-TRF-CONFIRMED";
      const ref = saved.bookingReference || saved.BookingReference || saved.id || fallbackRef;
      setSavedBookingRef(ref);
      showToast(`Transfer booked! Ref: ${ref}`, "success");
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
        <Text style={styles.loadingText}>Loading transfer details...</Text>
      </View>
    );
  }

  if (!transfer) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Transfer Route Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const transferImages = transfer?.Images && transfer.Images.length > 0 ? transfer.Images : [selectedVehicle?.ImageUrl || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"];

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
          <Image source={{ uri: transferImages[activeImageIndex] || transferImages[0] }} style={styles.heroImage} contentFit="cover" transition={200} />
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: transfer.Id,
                type: "transfer",
                title: transfer.Title,
                subtitle: `${transfer.Route} - ${selectedVehicle?.VehicleModel || "Private"}`,
                image: transferImages[0] || selectedVehicle?.ImageUrl || "",
                price: selectedVehicle?.Price,
                rating: transfer.Rating,
                link: `/transfers/${transfer.Id}`,
                location: transfer.City,
              });
            }}
          >
            <Ionicons
              name={isWishlisted(transfer.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(transfer.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
        </View>

        {transferImages.length > 1 && (
          <View style={styles.thumbStrip}>
            {transferImages.map((img, idx) => (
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
          <Text style={styles.categoryText}>Private Transfer • {transfer.City}</Text>
          <Text style={styles.title}>{transfer.Title}</Text>
          <Text style={styles.routeText}>🛣️ {transfer.Route}</Text>

          {/* Vehicle Selection */}
          <Text style={styles.sectionHeader}>Choose Vehicle Type</Text>
          {transfer.VehicleTypes.map((v) => {
            const isSelected = selectedVehicle?.VehicleModel === v.VehicleModel;
            return (
              <Pressable
                key={v.VehicleModel}
                style={[
                  styles.vehicleCard,
                  isSelected && { borderColor: primary, borderWidth: 2, backgroundColor: "#f0fdfa" },
                ]}
                onPress={() => setSelectedVehicle(v)}
              >
                <Image source={{ uri: v.ImageUrl }} style={styles.vehicleImage} contentFit="cover" transition={150} />
                <View style={styles.vehicleInfo}>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <Text style={styles.vehicleModel}>{v.VehicleModel}</Text>
                    {isSelected && (
                      <View style={{ backgroundColor: primary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                        <Text style={{ color: "#fff", fontSize: 10, fontWeight: "800" }}>Selected</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.vehicleCategory}>{v.Category || "Standard Transfer"}</Text>
                  <Text style={styles.vehicleMeta}>👥 {v.MaxPax} Pax • 🧳 {v.MaxBags} Bags</Text>
                  <Text style={[styles.vehiclePrice, { color: primary }]}>
                    {v.Currency || "₹"} {Number(v.Price ?? (v as any).price ?? 0).toLocaleString()}
                  </Text>
                </View>
              </Pressable>
            );
          })}

          {/* Guidelines */}
          <Text style={styles.sectionHeader}>Transfer Guidelines</Text>
          {transfer.LuggageRules ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>🧳 Luggage Policy:</Text>
              <Text style={styles.infoContent}>{transfer.LuggageRules}</Text>
            </View>
          ) : null}
          {transfer.CancellationPolicy ? (
            <View style={[styles.infoBox, { marginTop: 8 }]}>
              <Text style={styles.infoTitle}>🛡️ Cancellation Policy:</Text>
              <Text style={styles.infoContent}>{transfer.CancellationPolicy}</Text>
            </View>
          ) : null}

          {/* Passenger Form */}
          <Text style={styles.sectionHeader}>Passenger Details</Text>

          {!isAuthenticated && (
            <View style={styles.loginBanner}>
              <Text style={styles.loginBannerIcon}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginBannerTitle}>Login Required</Text>
                <Text style={styles.loginBannerDesc}>
                  Please log in to your {branding.name || "account"} to book this transfer service.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Pickup Date</Text>
            <TextInput
              style={styles.textInput}
              value={pickupDate}
              onChangeText={setPickupDate}
            />
            <Text style={styles.inputLabel}>Passenger Name</Text>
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

          {/* Related Transfers Section (Dynamic from SQL Server) */}
          {relatedTransfers.length > 0 && (
            <View style={styles.relatedSection}>
              <View style={styles.relatedHeaderRow}>
                <Text style={styles.relatedSectionTitle}>Similar Transfers</Text>
                <Pressable onPress={() => router.push("/transfers" as never)}>
                  <Text style={[styles.seeAllText, { color: primary }]}>View All</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedScrollContent}
              >
                {relatedTransfers.map((rel) => {
                  const relImg =
                    rel.Images?.[0] ||
                    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80";
                  const startingPrice = rel.VehicleTypes?.[0]?.Price || 2500;
                  const model = rel.VehicleTypes?.[0]?.VehicleModel || "Sedan";

                  return (
                    <Pressable
                      key={rel.Id}
                      style={styles.relatedCard}
                      onPress={() => router.push(`/transfers/${rel.Id}` as never)}
                    >
                      <Image source={{ uri: relImg }} style={styles.relatedCardImage} contentFit="cover" />
                      <View style={styles.relatedCardBody}>
                        <Text style={styles.relatedCardCity}>{rel.City}</Text>
                        <Text style={styles.relatedCardTitle} numberOfLines={2}>
                          {rel.Title}
                        </Text>
                        <Text style={styles.relatedCardModel}>🚗 {model}</Text>
                        <View style={styles.relatedCardPriceRow}>
                          <Text style={styles.relatedCardPriceLabel}>From</Text>
                          <Text style={styles.relatedCardPrice}>
                            {formatPrice(startingPrice)}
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
          <Text style={styles.bottomBarLabel}>{selectedVehicle?.VehicleModel || "Vehicle"}</Text>
          <Text style={styles.bottomBarPrice}>
            {formatPrice(selectedVehicle?.Price ?? 3200, selectedVehicle?.Currency || "INR")}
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
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm Transfer"}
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
            <Text style={styles.successModalTitle}>Transfer Confirmed!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your transfer reservation has been confirmed and stored in database. Official confirmation voucher is accessible in My Bookings.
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
  heroWrapper: { width: "100%", height: 230, position: "relative" },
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
  body: { padding: 16 },
  categoryText: { fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" },
  title: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  routeText: { fontSize: 13, color: "#475569", marginTop: 4, fontWeight: "600" },
  sectionHeader: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginTop: 22, marginBottom: 10 },
  vehicleCard: { backgroundColor: "#fff", borderRadius: 16, padding: 12, flexDirection: "row", gap: 12, marginBottom: 10, borderWidth: 1.5, borderColor: "#e2e8f0", alignItems: "center" },
  vehicleImage: { width: 90, height: 75, borderRadius: 12, backgroundColor: "#f1f5f9" },
  vehicleInfo: { flex: 1, justifyContent: "center" },
  vehicleModel: { fontSize: 14, fontWeight: "bold", color: "#0f172a" },
  vehicleCategory: { fontSize: 10, fontWeight: "700", color: "#64748b", textTransform: "uppercase", marginTop: 1 },
  vehicleMeta: { fontSize: 11, color: "#64748b", marginTop: 2 },
  vehiclePrice: { fontSize: 15, fontWeight: "900", color: "#0f172a", marginTop: 4 },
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
    color: "#64748B",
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
  relatedCardModel: {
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

