import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Modal,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useLocalization } from "@/contexts/LocalizationContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import {
  getHotels,
  getTours,
  getTransfers,
  getFlightOffers,
  calculateBuildPackage,
  createRealBooking,
} from "@/lib/moduleDataService";

const DESTINATIONS = ["Dubai", "Maldives", "Kashmir", "Bali", "Goa", "Singapore"];

export default function MobileBuildPackageScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { primaryColor, brandKey } = useBrandConfig();
  const { formatPrice } = useLocalization();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const primary = brandKey === "wanderly" ? primaryColor || "#2882c5" : primaryColor || "#2882c5";

  // Builder Parameters
  const [destination, setDestination] = useState("Dubai");
  const [nights, setNights] = useState(4);
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);

  // Available Inventory Components
  const [hotels, setHotels] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [flightOffers, setFlightOffers] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(true);

  // Selected Components
  const [selectedHotelId, setSelectedHotelId] = useState<string>("");
  const [selectedFlightId, setSelectedFlightId] = useState<string>("");
  const [selectedTransferId, setSelectedTransferId] = useState<string>("");
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>([]);

  // Calculation State
  const [calculating, setCalculating] = useState(false);
  const [pricingBreakdown, setPricingBreakdown] = useState<any>(null);

  // Passenger Contact State
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 86400000 * 15).toISOString().split("T")[0]
  );
  const [specialNotes, setSpecialNotes] = useState("Pure Veg Jain meals requested where applicable");

  // Booking result modal
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<any | null>(null);
  const [successModal, setSuccessModal] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name && !leadName) setLeadName(user.name);
      if (user.email && !leadEmail) setLeadEmail(user.email);
    }
  }, [user]);

  // Load Inventory from API
  useEffect(() => {
    let isMounted = true;
    setLoadingInventory(true);

    Promise.all([
      getHotels(brandKey || "wanderly"),
      getTours(brandKey || "wanderly"),
      getTransfers(brandKey || "wanderly"),
      getFlightOffers(brandKey || "wanderly"),
    ])
      .then(([hList, tList, trList, fList]) => {
        if (isMounted) {
          setHotels(hList || []);
          setTours(tList || []);
          setTransfers(trList || []);
          setFlightOffers(fList || []);

          const firstH = hList[0]?.Id || (hList[0] as any)?.id || "";
          if (firstH) setSelectedHotelId(firstH);
          const firstF = fList[0]?.Id || (fList[0] as any)?.id || "";
          if (firstF) setSelectedFlightId(firstF);
          const firstTr = trList[0]?.Id || (trList[0] as any)?.id || "";
          if (firstTr) setSelectedTransferId(firstTr);
          const firstT = tList[0]?.Id || (tList[0] as any)?.id || "";
          if (firstT) setSelectedTourIds([firstT]);

          setLoadingInventory(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoadingInventory(false);
      });

    return () => {
      isMounted = false;
    };
  }, [brandKey]);

  // Recalculate Pricing whenever components or pax change
  useEffect(() => {
    let isMounted = true;
    setCalculating(true);

    const payload = {
      brandId: brandKey || "wanderly",
      destination,
      nights,
      hotelId: selectedHotelId,
      flightOfferId: selectedFlightId,
      transferServiceId: selectedTransferId,
      tourIds: selectedTourIds,
      adultsCount,
      childrenCount,
    };

    calculateBuildPackage(payload)
      .then((res) => {
        if (isMounted && res) {
          setPricingBreakdown(res);
          setCalculating(false);
        } else if (isMounted) {
          // Client Fallback calculation
          fallbackCalculate();
          setCalculating(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          fallbackCalculate();
          setCalculating(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [
    destination,
    nights,
    adultsCount,
    childrenCount,
    selectedHotelId,
    selectedFlightId,
    selectedTransferId,
    selectedTourIds,
    hotels,
    flightOffers,
    transfers,
    tours,
  ]);

  const fallbackCalculate = () => {
    const totalPax = adultsCount + childrenCount;
    const hotel = hotels.find((h) => (h.Id || h.id) === selectedHotelId);
    const flight = flightOffers.find((f) => (f.Id || f.id) === selectedFlightId);
    const transfer = transfers.find((tr) => (tr.Id || tr.id) === selectedTransferId);
    const selectedTours = tours.filter((t) => selectedTourIds.includes(t.Id || t.id));

    const hotelPrice = (Number(hotel?.PriceFrom ?? hotel?.priceFrom ?? 6800)) * nights;
    const flightPrice = (Number(flight?.Price ?? flight?.price ?? 18500)) * totalPax;
    const transferPrice = Number(transfer?.Price ?? transfer?.price ?? 2200);
    const toursPrice = selectedTours.reduce(
      (sum, t) => sum + Number(t.Price ?? t.price ?? 2500) * totalPax,
      0
    );

    const originalTotal = hotelPrice + flightPrice + transferPrice + toursPrice;
    const discountAmount = Math.round(originalTotal * 0.15); // 15% custom bundle savings
    const bundlePrice = originalTotal - discountAmount;

    setPricingBreakdown({
      hotelTotal: hotelPrice,
      flightTotal: flightPrice,
      transferTotal: transferPrice,
      toursTotal: toursPrice,
      originalTotal,
      discountPercentage: 15,
      discountAmount,
      bundlePrice,
      currency: "INR",
    });
  };

  const toggleTour = (tourId: string) => {
    setSelectedTourIds((prev) =>
      prev.includes(tourId) ? prev.filter((id) => id !== tourId) : [...prev, tourId]
    );
  };

  const handleBookPackage = async () => {
    setBookingError(null);
    if (!isAuthenticated || !user) {
      router.push("/login?returnUrl=/build-package" as never);
      return;
    }

    if (!leadName.trim()) {
      setBookingError("Please provide the lead traveler full name.");
      return;
    }
    if (!leadEmail.trim() || !leadEmail.includes("@")) {
      setBookingError("Please provide a valid email address for voucher and tickets.");
      return;
    }
    if (!leadPhone.trim()) {
      setBookingError("Please enter a mobile WhatsApp contact number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedHotel = hotels.find((h) => (h.Id || h.id) === selectedHotelId);
      const totalCost = pricingBreakdown?.bundlePrice || 48500;

      const payload = {
        moduleType: "BUILDPACKAGE",
        itemId: `custom-pkg-${destination.toLowerCase()}`,
        itemTitle: `Custom ${destination} Holiday Package (${nights}N/${nights + 1}D)`,
        itemSubtitle: `${selectedHotel?.Name || "4-Star Hotel"} + Flights + Transfers + ${selectedTourIds.length} Tours`,
        itemImage: (selectedHotel?.Images && selectedHotel.Images[0]) || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
        clientEstimatedPrice: totalCost,
        currency: pricingBreakdown?.currency || "INR",
        startDate,
        endDate: new Date(new Date(startDate).getTime() + nights * 86400000)
          .toISOString()
          .split("T")[0],
        customerName: leadName.trim(),
        customerEmail: leadEmail.trim().toLowerCase(),
        customerPhone: leadPhone.trim(),
        optionName: `${nights} Nights Custom Itinerary (${adultsCount} Adults${childrenCount > 0 ? `, ${childrenCount} Kids` : ""})`,
        guestsCount: adultsCount + childrenCount,
        specialRequests: specialNotes.trim(),
        brandId: brandKey || "wanderly",
        userId: user.id,
      };

      const result = await createRealBooking(payload);
      setSavedBooking(result);
      setSuccessModal(true);
      showToast({
        type: "success",
        title: "Package Created & Confirmed!",
        message: `Your customized ${destination} itinerary is confirmed with reference ${result.bookingReference || result.referenceNumber}`,
      });
    } catch (err: any) {
      setBookingError(err?.message || "Failed to confirm package. Please check details and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Build Custom Package</Text>
            <Text style={styles.headerSubtitle}>
              Assemble hotels, flights, private transfers & tours with bundle discounts
            </Text>
          </View>
        </View>

        {/* Destination Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destRow}>
          {DESTINATIONS.map((d) => {
            const active = destination === d;
            return (
              <Pressable
                key={d}
                onPress={() => setDestination(d)}
                style={[styles.destChip, active && { backgroundColor: primary, borderColor: primary }]}
              >
                <Text style={[styles.destChipText, active && { color: "#FFFFFF", fontWeight: "700" }]}>
                  📍 {d}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Step 1: Trip Duration & Travelers */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.stepBadge, { backgroundColor: primary }]}>
              <Text style={styles.stepBadgeText}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>Trip Duration & Travelers</Text>
          </View>

          <View style={styles.countersGrid}>
            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>Duration (Nights)</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => setNights(Math.max(2, nights - 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>-</Text>
                </Pressable>
                <Text style={styles.stepperValue}>{nights}N / {nights + 1}D</Text>
                <Pressable
                  onPress={() => setNights(Math.min(14, nights + 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>Adults (12+ yrs)</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => setAdultsCount(Math.max(1, adultsCount - 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>-</Text>
                </Pressable>
                <Text style={styles.stepperValue}>{adultsCount} Adults</Text>
                <Pressable
                  onPress={() => setAdultsCount(Math.min(8, adultsCount + 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.counterBox}>
              <Text style={styles.counterLabel}>Children (2-11 yrs)</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>-</Text>
                </Pressable>
                <Text style={styles.stepperValue}>{childrenCount} Kids</Text>
                <Pressable
                  onPress={() => setChildrenCount(Math.min(6, childrenCount + 1))}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperBtnText}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {/* Step 2: Choose Accommodation */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.stepBadge, { backgroundColor: primary }]}>
              <Text style={styles.stepBadgeText}>2</Text>
            </View>
            <Text style={styles.sectionTitle}>Select Hotel / Resort</Text>
          </View>

          {loadingInventory ? (
            <ActivityIndicator color={primary} size="small" />
          ) : (
            <View style={styles.itemSelectionList}>
              {hotels.slice(0, 4).map((h) => {
                const hId = h.Id || h.id;
                const isSelected = selectedHotelId === hId;
                const hPrice = Number(h.PriceFrom ?? h.priceFrom ?? 6800);

                return (
                  <Pressable
                    key={hId}
                    onPress={() => setSelectedHotelId(hId)}
                    style={[
                      styles.selectionCard,
                      isSelected && { borderColor: primary, backgroundColor: "#F0F9FF" },
                    ]}
                  >
                    <Image
                      source={{ uri: (h.Images && h.Images[0]) || (h.images && h.images[0]) || "" }}
                      style={styles.cardThumb}
                      contentFit="cover"
                    />
                    <View style={styles.cardInfo}>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        {h.Name || h.name}
                      </Text>
                      <Text style={styles.itemSubtitle} numberOfLines={1}>
                        {h.Location || h.location || h.City} • {h.StarRating || h.starRating || "4★"}
                      </Text>
                      <Text style={[styles.itemPrice, { color: primary }]}>
                        {formatPrice(hPrice)} / night
                      </Text>
                    </View>
                    <Ionicons
                      name={isSelected ? "radio-button-on" : "radio-button-off"}
                      size={20}
                      color={isSelected ? primary : "#CBD5E1"}
                    />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Step 3: Choose Flights */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.stepBadge, { backgroundColor: primary }]}>
              <Text style={styles.stepBadgeText}>3</Text>
            </View>
            <Text style={styles.sectionTitle}>Select Flight (Round-Trip)</Text>
          </View>

          <View style={styles.itemSelectionList}>
            {flightOffers.slice(0, 3).map((f) => {
              const fId = f.Id || f.id;
              const isSelected = selectedFlightId === fId;
              const fPrice = Number(f.Price ?? f.price ?? 18500);

              return (
                <Pressable
                  key={fId}
                  onPress={() => setSelectedFlightId(fId)}
                  style={[
                    styles.selectionCard,
                    isSelected && { borderColor: primary, backgroundColor: "#F0F9FF" },
                  ]}
                >
                  <View style={styles.flightIconBox}>
                    <FontAwesome5 name="plane" size={18} color={primary} />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {f.Airline || f.airline} • {f.FlightNumber || f.flightNumber || "Direct"}
                    </Text>
                    <Text style={styles.itemSubtitle} numberOfLines={1}>
                      {f.OriginCity || f.originCity} ⇄ {f.DestinationCity || f.destinationCity} • {f.CabinClass || "Economy"}
                    </Text>
                    <Text style={[styles.itemPrice, { color: primary }]}>
                      {formatPrice(fPrice)} / traveler
                    </Text>
                  </View>
                  <Ionicons
                    name={isSelected ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={isSelected ? primary : "#CBD5E1"}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Step 4: Choose Airport Transfers */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.stepBadge, { backgroundColor: primary }]}>
              <Text style={styles.stepBadgeText}>4</Text>
            </View>
            <Text style={styles.sectionTitle}>Select Airport & Hotel Transfers</Text>
          </View>

          <View style={styles.itemSelectionList}>
            {transfers.slice(0, 3).map((tr) => {
              const trId = tr.Id || tr.id;
              const isSelected = selectedTransferId === trId;
              const trPrice = Number(tr.Price ?? tr.price ?? 2200);

              return (
                <Pressable
                  key={trId}
                  onPress={() => setSelectedTransferId(trId)}
                  style={[
                    styles.selectionCard,
                    isSelected && { borderColor: primary, backgroundColor: "#F0F9FF" },
                  ]}
                >
                  <View style={styles.transferIconBox}>
                    <FontAwesome5 name="car" size={18} color="#059669" />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {tr.VehicleType || tr.vehicleType || "Private Sedan"}
                    </Text>
                    <Text style={styles.itemSubtitle} numberOfLines={1}>
                      {tr.PickupLocation || tr.pickupLocation} ➔ {tr.DropoffLocation || tr.dropoffLocation}
                    </Text>
                    <Text style={[styles.itemPrice, { color: primary }]}>
                      {formatPrice(trPrice)} per vehicle
                    </Text>
                  </View>
                  <Ionicons
                    name={isSelected ? "radio-button-on" : "radio-button-off"}
                    size={20}
                    color={isSelected ? primary : "#CBD5E1"}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Step 5: Add Sightseeing Tours & Activities */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.stepBadge, { backgroundColor: primary }]}>
              <Text style={styles.stepBadgeText}>5</Text>
            </View>
            <Text style={styles.sectionTitle}>Add Sightseeing Experiences</Text>
          </View>

          <View style={styles.itemSelectionList}>
            {tours.slice(0, 5).map((t) => {
              const tId = t.Id || t.id;
              const isSelected = selectedTourIds.includes(tId);
              const tPrice = Number(t.Price ?? t.price ?? 2500);

              return (
                <Pressable
                  key={tId}
                  onPress={() => toggleTour(tId)}
                  style={[
                    styles.selectionCard,
                    isSelected && { borderColor: primary, backgroundColor: "#F0F9FF" },
                  ]}
                >
                  <Image
                    source={{ uri: (t.Images && t.Images[0]) || (t.images && t.images[0]) || "" }}
                    style={styles.cardThumb}
                    contentFit="cover"
                  />
                  <View style={styles.cardInfo}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {t.Title || t.title}
                    </Text>
                    <Text style={styles.itemSubtitle} numberOfLines={1}>
                      {t.City || t.city} • Duration: {t.Duration || "4-5 Hours"}
                    </Text>
                    <Text style={[styles.itemPrice, { color: primary }]}>
                      +{formatPrice(tPrice)} / guest
                    </Text>
                  </View>
                  <Ionicons
                    name={isSelected ? "checkbox" : "square-outline"}
                    size={22}
                    color={isSelected ? primary : "#CBD5E1"}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Step 6: Pricing Breakdown & Lead Passenger */}
        <View style={[styles.sectionCard, styles.summarySection]}>
          <Text style={styles.sectionTitle}>Package Pricing & Reservation</Text>
          <Text style={styles.sectionSubtitle}>
            Special Gujju Tours 15% custom bundle savings applied automatically
          </Text>

          {calculating ? (
            <ActivityIndicator color={primary} size="small" style={{ marginVertical: 12 }} />
          ) : pricingBreakdown ? (
            <View style={styles.breakdownBox}>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Accommodation ({nights} Nights)</Text>
                <Text style={styles.breakdownVal}>
                  {formatPrice(pricingBreakdown.hotelTotal || 0)}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>
                  Flights ({adultsCount + childrenCount} Travelers)
                </Text>
                <Text style={styles.breakdownVal}>
                  {formatPrice(pricingBreakdown.flightTotal || 0)}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Airport Transfer</Text>
                <Text style={styles.breakdownVal}>
                  {formatPrice(pricingBreakdown.transferTotal || 0)}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>
                  Tours ({selectedTourIds.length} Selected)
                </Text>
                <Text style={styles.breakdownVal}>
                  {formatPrice(pricingBreakdown.toursTotal || 0)}
                </Text>
              </View>

              <View style={[styles.breakdownRow, styles.discountRow]}>
                <Text style={styles.discountLabel}>🎉 Bundle Discount ({pricingBreakdown.discountPercentage || 15}%)</Text>
                <Text style={styles.discountVal}>
                  -{formatPrice(pricingBreakdown.discountAmount || 0)}
                </Text>
              </View>

              <View style={[styles.breakdownRow, styles.grandTotalRow]}>
                <Text style={styles.grandTotalLabel}>Total Bundle Price</Text>
                <Text style={[styles.grandTotalVal, { color: primary }]}>
                  {formatPrice(pricingBreakdown.bundlePrice || 0)}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Passenger Information */}
          <View style={styles.passengerInputs}>
            {!isAuthenticated && (
              <View style={styles.loginBanner}>
                <Text style={styles.loginBannerIcon}>🔒</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.loginBannerTitle}>Login Required</Text>
                  <Text style={styles.loginBannerDesc}>
                    Please log in to your Gujju Tours account to book this custom holiday bundle.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Departure Date *</Text>
              <TextInput
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Lead Passenger Full Name *</Text>
              <TextInput
                value={leadName}
                onChangeText={setLeadName}
                placeholder="Full Name as per Passport"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address (for vouchers) *</Text>
              <TextInput
                value={leadEmail}
                onChangeText={setLeadEmail}
                placeholder="name@example.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>WhatsApp Mobile Number *</Text>
              <TextInput
                value={leadPhone}
                onChangeText={setLeadPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Dietary & Meal Preferences</Text>
              <TextInput
                value={specialNotes}
                onChangeText={setSpecialNotes}
                placeholder="e.g. Pure Veg Jain meals requested where applicable"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
            </View>
          </View>

          {bookingError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {bookingError}</Text>
            </View>
          )}

          <Pressable
            style={[styles.confirmBtn, { backgroundColor: primary }]}
            onPress={handleBookPackage}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Text style={styles.confirmBtnText}>
                  {!isAuthenticated ? "🔒 Sign In to Book with Gujju Tours" : "Confirm Custom Package & Get Tickets"}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          <View style={styles.securityBox}>
            <Text style={styles.securityText}>🔒 256-Bit SSL Instant QR Ticketing</Text>
            <Text style={styles.securityText}>Real SQL Server Database Persistence</Text>
          </View>
        </View>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalSuccessIcon}>
              <Ionicons name="checkmark-circle" size={48} color="#16A34A" />
            </View>
            <Text style={styles.modalTitle}>Custom Package Confirmed!</Text>
            <Text style={styles.modalSubtitle}>
              Your holiday package for {destination} is booked with Gujju Tours.
            </Text>

            {savedBooking && (
              <View style={styles.voucherBox}>
                <Text style={styles.voucherRef}>
                  Reference: {savedBooking.bookingReference || savedBooking.referenceNumber}
                </Text>
                <Text style={styles.voucherTitle}>{savedBooking.itemTitle}</Text>
                <Text style={styles.voucherDates}>
                  {startDate} ({nights} Nights • {adultsCount + childrenCount} Travelers)
                </Text>
                <Text style={styles.voucherAmount}>
                  Total Paid: {formatPrice(savedBooking.totalPrice || pricingBreakdown?.bundlePrice || 0)}
                </Text>
              </View>
            )}

            <Pressable
              style={[styles.modalActionBtn, { backgroundColor: primary }]}
              onPress={() => {
                setSuccessModal(false);
                router.replace("/(tabs)/trips" as any);
              }}
            >
              <Text style={styles.modalActionBtnText}>View in My Bookings</Text>
            </Pressable>

            <Pressable
              style={styles.modalCloseBtn}
              onPress={() => {
                setSuccessModal(false);
                router.back();
              }}
            >
              <Text style={styles.modalCloseBtnText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  destRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 2,
  },
  destChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  destChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  stepBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 14,
  },
  countersGrid: {
    gap: 12,
  },
  counterBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counterLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    overflow: "hidden",
  },
  stepperBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  stepperBtnText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  stepperValue: {
    paddingHorizontal: 10,
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  itemSelectionList: {
    gap: 10,
  },
  selectionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  cardThumb: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
  },
  flightIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  transferIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  itemSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 12,
    fontWeight: "800",
    marginTop: 2,
  },
  summarySection: {
    backgroundColor: "#F0F9FF",
    borderColor: "#BAE6FD",
  },
  breakdownBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
    gap: 6,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  breakdownLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  breakdownVal: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  discountRow: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  discountLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#059669",
  },
  discountVal: {
    fontSize: 12,
    fontWeight: "800",
    color: "#059669",
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
    marginTop: 4,
  },
  grandTotalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  grandTotalVal: {
    fontSize: 18,
    fontWeight: "900",
  },
  passengerInputs: {
    gap: 10,
    marginBottom: 14,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    fontSize: 13,
    color: "#0F172A",
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  errorText: {
    fontSize: 12,
    color: "#B91C1C",
    fontWeight: "600",
  },
  confirmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  securityBox: {
    alignItems: "center",
    marginTop: 12,
    gap: 2,
  },
  securityText: {
    fontSize: 10,
    color: "#64748B",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  modalSuccessIcon: {
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  voucherBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    width: "100%",
    marginBottom: 16,
    gap: 4,
  },
  voucherRef: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0284c7",
  },
  voucherTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  voucherDates: {
    fontSize: 12,
    color: "#64748B",
  },
  voucherAmount: {
    fontSize: 14,
    fontWeight: "800",
    color: "#16A34A",
    marginTop: 4,
  },
  modalActionBtn: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  modalActionBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  modalCloseBtn: {
    paddingVertical: 8,
  },
  modalCloseBtnText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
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
