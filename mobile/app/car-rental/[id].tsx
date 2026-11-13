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
import { getCarRentalById, getCarRentals, createRealBooking } from "@/lib/moduleDataService";
import type { CarRentalDetail } from "@/data/detailedModuleData";

const PICKUP_LOCATIONS = [
  "Langkawi International Airport (LGK)",
  "Kuah Ferry Jetty Terminal",
  "Pantai Cenang Hotel Delivery",
  "Pantai Tengah Resort Lobby",
  "Tanjung Rhu Villa Drop-off",
];

export default function MobileCarRentalDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { primaryColor, brandKey, branding } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [car, setCar] = useState<CarRentalDetail | null>(null);
  const [relatedCars, setRelatedCars] = useState<CarRentalDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking Form State
  const [pickupLoc, setPickupLoc] = useState(PICKUP_LOCATIONS[0]);
  const [rentalDays, setRentalDays] = useState(3);
  const [pickupDate] = useState("2026-11-06");
  const [returnDate] = useState("2026-11-09");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState((user as any)?.phone || "");
  const [driverEmail, setDriverEmail] = useState("");
  const [driverAgeAgreed, setDriverAgeAgreed] = useState(true);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const primary = brandKey === "travelpro" ? "#FF932C" : primaryColor || "#2882c5";

  useEffect(() => {
    if (user?.name && !driverName) {
      setDriverName(user.name);
    }
    if (user?.email && !driverEmail) {
      setDriverEmail(user.email);
    }
  }, [user, driverName, driverEmail]);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getCarRentalById(id)
      .then((data) => {
        if (isMounted) {
          setCar(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getCarRentals(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedCars(all.filter((c) => (c.Id || c.id) !== id).slice(0, 3));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const pricePerDay = car?.PricePerDay || 35;
  const totalPrice = pricePerDay * rentalDays;

  const handleBookCar = async () => {
    if (!isAuthenticated || !user) {
      showToast("Please sign in to confirm car rental booking", "info");
      router.push(`/login?returnUrl=/car-rental/${id}` as never);
      return;
    }

    if (!driverName.trim() || !driverPhone.trim()) {
      Alert.alert("Details Required", "Please enter driver full name and contact phone number.");
      return;
    }
    if (!driverAgeAgreed) {
      Alert.alert("Age Requirement", "The primary driver must be between 21 and 70 years old with a valid license.");
      return;
    }

    setBookingLoading(true);
    try {
      const saved = await createRealBooking({
        moduleType: "CARRENTAL",
        itemId: car?.Id || id,
        itemTitle: car?.Title || car?.Name || "Car Rental",
        itemSubtitle: `${car?.Category || "Compact"} • ${rentalDays} Days Rental • Pickup: ${pickupLoc}`,
        itemImage: (car?.Images || [])[0] || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: driverName.trim(),
        customerEmail: user.email,
        customerPhone: driverPhone.trim(),
        startDate: pickupDate,
        endDate: returnDate,
        optionName: `${car?.Transmission || "Automatic"} • ${car?.FuelType || "Petrol"}`,
        guestsCount: car?.Seats || 4,
        clientEstimatedPrice: Number(totalPrice),
        currency: car?.Currency || (brandKey === "wanderly" ? "INR" : "USD"),
        bookingDetailsJson: JSON.stringify({ pickupLocation: pickupLoc, rentalDays }),
      });

      const fallbackRef =
        brandKey === "travelpro"
          ? "TGA-CAR-CONFIRMED"
          : brandKey === "mytravel"
          ? "TH-CAR-CONFIRMED"
          : "GT-CAR-CONFIRMED";
      const ref = saved.bookingReference || saved.BookingReference || saved.id || fallbackRef;
      setBookingRef(ref);
      setBookingSuccess(true);
      showToast(`Car rental booked! Ref: ${ref}`, "success");
    } catch (err: any) {
      Alert.alert(
        "Booking Failed",
        err?.message ||
          (brandKey === "mytravel"
            ? "Could not complete your car rental booking."
            : "Could not save car rental in SQL Server database.")
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading vehicle details...</Text>
      </View>
    );
  }

  if (!car) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Vehicle Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const wishlisted = isWishlisted(car.Id);
  const carImages = car.Images && car.Images.length > 0 ? car.Images : ["https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80"];
  const mainImg = carImages[activeImageIdx] || carImages[0];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Image */}
        <View style={styles.heroWrapper}>
          <Image source={{ uri: mainImg }} style={styles.heroImage} contentFit="contain" />

          {/* Header Buttons */}
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>

          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: car.Id,
                type: "carrental",
                title: car.Title,
                subtitle: `${car.Category} • ${car.Seats} Seater`,
                image: mainImg,
                price: `$${car.PricePerDay}/day`,
                rating: car.Rating,
                link: `/car-rental/${car.Id}`,
                location: car.City,
              });
            }}
          >
            <Ionicons
              name={wishlisted ? "heart" : "heart-outline"}
              size={22}
              color={wishlisted ? "#E11D48" : "#0F172A"}
            />
          </Pressable>
        </View>

        {carImages.length > 1 && (
          <View style={styles.thumbStrip}>
            {carImages.map((img, idx) => (
              <Pressable
                key={idx}
                onPress={() => setActiveImageIdx(idx)}
                style={[
                  styles.thumbBox,
                  activeImageIdx === idx && { borderColor: primary, borderWidth: 2 }
                ]}
              >
                <Image source={{ uri: img }} style={styles.thumbImage} contentFit="cover" />
              </Pressable>
            ))}
          </View>
        )}

        {/* Vehicle Body Info */}
        <View style={styles.content}>
          <View style={styles.categoryRow}>
            <View style={[styles.badge, { backgroundColor: primary }]}>
              <Text style={styles.badgeText}>{car.Category}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={styles.ratingBadgeText}>{car.Rating.toFixed(1)}</Text>
              <Text style={styles.reviewsText}>({car.ReviewsCount} reviews)</Text>
            </View>
          </View>

          <Text style={styles.title}>{car.Title}</Text>
          <Text style={styles.location}>📍 {car.Location || `${car.City || "Langkawi"}, ${car.Country || "Malaysia"}`}</Text>

          {/* Price Block */}
          <View style={styles.priceContainer}>
            <View>
              <Text style={styles.priceSubtext}>Daily Rental Rate</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceMain}>${car.PricePerDay}</Text>
                <Text style={styles.pricePer}> / day (USD)</Text>
              </View>
            </View>
            <View style={styles.freeCancelBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#16A34A" />
              <Text style={styles.freeCancelText}>Free Cancel (24h)</Text>
            </View>
          </View>

          {/* Vehicle Specifications */}
          <Text style={styles.sectionHeader}>Vehicle Specifications</Text>
          <View style={styles.specsGrid}>
            <View style={styles.specCard}>
              <Ionicons name="people" size={18} color="#FF932C" />
              <Text style={styles.specVal}>{car.Seats} Seater</Text>
              <Text style={styles.specLbl}>Passenger Capacity</Text>
            </View>
            <View style={styles.specCard}>
              <Ionicons name="briefcase" size={18} color="#FF932C" />
              <Text style={styles.specVal}>{car.LargeBags || 3} Luggage</Text>
              <Text style={styles.specLbl}>Boot Capacity</Text>
            </View>
            <View style={styles.specCard}>
              <Ionicons name="cog" size={18} color="#FF932C" />
              <Text style={styles.specVal}>{car.Transmission}</Text>
              <Text style={styles.specLbl}>Gearbox</Text>
            </View>
            <View style={styles.specCard}>
              <Ionicons name="speedometer" size={18} color="#FF932C" />
              <Text style={styles.specVal}>{car.FuelType}</Text>
              <Text style={styles.specLbl}>Fuel / Hybrid</Text>
            </View>
          </View>

          {/* Included Features */}
          <Text style={styles.sectionHeader}>Included with Rental</Text>
          <View style={styles.featuresList}>
            {car.Features.map((feat, idx) => (
              <View key={idx} style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
                <Text style={styles.featureText}>{feat}</Text>
              </View>
            ))}
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              <Text style={styles.featureText}>24/7 Island Breakdown Support & Replacement Car</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
              <Text style={styles.featureText}>Clean Vehicle Sanitization & Air Conditioning Check</Text>
            </View>
          </View>

          {/* Booking Section */}
          <View style={styles.bookingBox}>
            <Text style={styles.bookingTitle}>Reserve This Vehicle</Text>

            {bookingSuccess ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={48} color="#16A34A" />
                <Text style={styles.successTitle}>Booking Confirmed!</Text>
                <Text style={styles.successRef}>Ref: {bookingRef}</Text>
                <Text style={styles.successDesc}>
                  Your {car.Title} has been reserved. A confirmation email has been sent. Meet our agent at {pickupLoc}.
                </Text>
                <Pressable
                  style={[styles.doneBtn, { backgroundColor: primary }]}
                  onPress={() => router.back()}
                >
                  <Text style={styles.doneBtnText}>Back to Fleet</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.form}>
                {/* Pickup Location */}
                <Text style={styles.fieldLabel}>PICK-UP & RETURN POINT</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.locScroll}>
                  {PICKUP_LOCATIONS.map((loc) => {
                    const isSelected = pickupLoc === loc;
                    return (
                      <Pressable
                        key={loc}
                        style={[styles.locPill, isSelected && { backgroundColor: primary, borderColor: primary }]}
                        onPress={() => setPickupLoc(loc)}
                      >
                        <Text style={[styles.locPillText, isSelected && { color: "#FFFFFF", fontWeight: "800" }]}>
                          {loc.split("(")[0].trim()}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Rental Duration Days */}
                <Text style={[styles.fieldLabel, { marginTop: 12 }]}>RENTAL DURATION</Text>
                <View style={styles.daysRow}>
                  {[1, 2, 3, 5, 7].map((d) => (
                    <Pressable
                      key={d}
                      style={[styles.dayChip, rentalDays === d && { backgroundColor: primary, borderColor: primary }]}
                      onPress={() => setRentalDays(d)}
                    >
                      <Text style={[styles.dayChipText, rentalDays === d && { color: "#FFFFFF", fontWeight: "800" }]}>
                        {d} {d === 1 ? "Day" : "Days"}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Driver Info */}
                {!isAuthenticated && (
                  <View style={styles.loginBanner}>
                    <Text style={styles.loginBannerIcon}>🔒</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.loginBannerTitle}>Login Required</Text>
                      <Text style={styles.loginBannerDesc}>
                        Please log in to your {brandKey === "mytravel" ? "Technoheaven" : "Gujju Tours"} account to confirm this car rental booking.
                      </Text>
                    </View>
                  </View>
                )}

                <Text style={[styles.fieldLabel, { marginTop: 14 }]}>PRIMARY DRIVER NAME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Full name as on driving license"
                  value={driverName}
                  onChangeText={setDriverName}
                  placeholderTextColor="#94A3B8"
                />

                <Text style={[styles.fieldLabel, { marginTop: 10 }]}>PHONE (WHATSAPP)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+60 / +91 / +1 contact number"
                  keyboardType="phone-pad"
                  value={driverPhone}
                  onChangeText={setDriverPhone}
                  placeholderTextColor="#94A3B8"
                />

                <Text style={[styles.fieldLabel, { marginTop: 10 }]}>EMAIL ADDRESS</Text>
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={driverEmail}
                  onChangeText={setDriverEmail}
                  placeholderTextColor="#94A3B8"
                />

                {/* Driver Age Checkbox */}
                <Pressable
                  style={styles.agreeRow}
                  onPress={() => setDriverAgeAgreed(!driverAgeAgreed)}
                >
                  <Ionicons
                    name={driverAgeAgreed ? "checkbox" : "square-outline"}
                    size={20}
                    color={driverAgeAgreed ? primary : "#94A3B8"}
                  />
                  <Text style={styles.agreeText}>
                    I confirm driver is aged 21-70 with a valid national / international driving license.
                  </Text>
                </Pressable>

                {/* Price Breakdown */}
                <View style={styles.summaryBox}>
                  <View style={styles.sumRow}>
                    <Text style={styles.sumLabel}>${car.PricePerDay || car.DailyPrice || 0} x {rentalDays} Days</Text>
                    <Text style={styles.sumVal}>${(car.PricePerDay || car.DailyPrice || 0) * rentalDays}</Text>
                  </View>
                  <View style={styles.sumRow}>
                    <Text style={styles.sumLabel}>CDW Insurance & Taxes</Text>
                    <Text style={styles.sumFree}>FREE</Text>
                  </View>
                  <View style={[styles.sumRow, styles.sumTotalRow]}>
                    <Text style={styles.sumTotalLabel}>Total Due (USD)</Text>
                    <Text style={[styles.sumTotalVal, { color: primary }]}>${totalPrice}</Text>
                  </View>
                </View>

                <Pressable
                  style={[styles.submitBtn, { backgroundColor: primary }]}
                  onPress={handleBookCar}
                >
                  <Text style={styles.submitBtnText}>
                    {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : `Confirm Car Rental ($${totalPrice})`}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>

          {/* Related Vehicles Section */}
          {relatedCars.length > 0 && (
            <View style={{ marginTop: 24, marginBottom: 20 }}>
              <Text style={styles.sectionHeader}>Similar Rental Vehicles</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 8 }}>
                {relatedCars.map((relCar) => {
                  const rId = relCar.Id || relCar.id;
                  const rTitle = relCar.Title || relCar.title || "Vehicle";
                  const rPrice = relCar.PricePerDay || relCar.pricePerDay || 30;
                  const rImg = (relCar.Images || [])[0] || "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80";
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
                      onPress={() => router.push(`/car-rental/${rId}` as never)}
                    >
                      <Image source={{ uri: rImg }} style={{ width: "100%", height: 120 }} contentFit="cover" />
                      <View style={{ padding: 10 }}>
                        <Text style={{ fontSize: 13, fontWeight: "800", color: "#0F172A" }} numberOfLines={1}>
                          {rTitle}
                        </Text>
                        <Text style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                          {relCar.Category || "Sedan"} • {relCar.Seats || 5} Seats
                        </Text>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                          <Text style={{ fontSize: 13, fontWeight: "900", color: "#CC6C15" }}>
                            ${rPrice}/day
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  backBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  heroWrapper: {
    width: "100%",
    height: 240,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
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
    backgroundColor: "#F1F5F9",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  backIconBtn: {
    position: "absolute",
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  wishlistIconBtn: {
    position: "absolute",
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 16,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingBadgeText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  reviewsText: {
    fontSize: 11,
    color: "#64748B",
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 8,
    letterSpacing: -0.4,
  },
  location: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 3,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  priceSubtext: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
    marginTop: 2,
  },
  priceMain: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
  },
  pricePer: {
    fontSize: 12,
    color: "#64748B",
  },
  freeCancelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DCFCE7",
  },
  freeCancelText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#16A34A",
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 20,
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  specCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
  },
  specVal: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  specLbl: {
    fontSize: 10,
    color: "#64748B",
  },
  featuresList: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  featureText: {
    flex: 1,
    fontSize: 12,
    color: "#334155",
    fontWeight: "600",
  },
  bookingBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  bookingTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 14,
  },
  form: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  locScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  locPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
  },
  locPillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#334155",
  },
  daysRow: {
    flexDirection: "row",
    gap: 8,
  },
  dayChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    alignItems: "center",
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: "#0F172A",
    marginBottom: 4,
  },
  agreeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 10,
  },
  agreeText: {
    flex: 1,
    fontSize: 11,
    color: "#64748B",
    lineHeight: 16,
  },
  summaryBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
  },
  sumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sumLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  sumVal: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  sumFree: {
    fontSize: 11,
    fontWeight: "800",
    color: "#16A34A",
  },
  sumTotalRow: {
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  sumTotalLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  sumTotalVal: {
    fontSize: 18,
    fontWeight: "900",
  },
  submitBtn: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  successBox: {
    alignItems: "center",
    paddingVertical: 16,
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 10,
  },
  successRef: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FF932C",
    marginTop: 4,
  },
  successDesc: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  doneBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  doneBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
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
