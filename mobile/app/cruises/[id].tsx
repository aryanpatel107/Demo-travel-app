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
  KeyboardAvoidingView,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useLocalization } from "@/contexts/LocalizationContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { getCruiseById, getCruises, createRealBooking } from "@/lib/moduleDataService";

export default function MobileCruiseDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { primaryColor, brandKey, branding } = useBrandConfig();
  const { formatPrice } = useLocalization();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [cruise, setCruise] = useState<any | null>(null);
  const [relatedCruises, setRelatedCruises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCabin, setSelectedCabin] = useState<any | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Booking Form State
  const defaultSail = new Date(Date.now() + 86400000 * 20).toISOString().split("T")[0];
  const [sailDate, setSailDate] = useState(defaultSail);
  const [guestCount, setGuestCount] = useState(2);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [passengerPhone, setPassengerPhone] = useState((user as any)?.phone || "");
  const [specialRequests, setSpecialRequests] = useState("Pure Veg Jain meals requested");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<any | null>(null);
  const [successModal, setSuccessModal] = useState(false);

  const primary = brandKey === "wanderly" ? primaryColor || "#0284c7" : primaryColor || "#0284c7";

  useEffect(() => {
    if (user) {
      if (user.name && !passengerName) setPassengerName(user.name);
      if (user.email && !passengerEmail) setPassengerEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getCruiseById(id)
      .then((data) => {
        if (isMounted) {
          setCruise(data);
          const cabins = data?.CabinTypes || data?.cabinTypes || [];
          if (cabins.length > 0) {
            setSelectedCabin(cabins[0]);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });

    getCruises(brandKey || "wanderly")
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedCruises(all.filter((c) => (c.Id || c.id) !== id).slice(0, 4));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const cabinRate = selectedCabin
    ? Number(selectedCabin.PricePerPerson ?? selectedCabin.pricePerPerson ?? cruise?.Price ?? 38500)
    : Number(cruise?.Price ?? 38500);

  const totalPrice = cabinRate * guestCount;

  const handleBookNow = async () => {
    setBookingError(null);
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/cruises/${id}` as never);
      return;
    }

    if (!passengerName.trim()) {
      setBookingError("Please enter the primary passenger full name.");
      return;
    }
    if (!passengerEmail.trim() || !passengerEmail.includes("@")) {
      setBookingError("Please provide a valid email address for electronic cruise tickets.");
      return;
    }
    if (!passengerPhone.trim()) {
      setBookingError("Please provide a contact phone number for port terminal clearance.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        moduleType: "CRUISE",
        itemId: cruise.Id || cruise.id,
        itemTitle: cruise.Title || cruise.title,
        itemSubtitle: `${cruise.ShipName || cruise.shipName} • ${selectedCabin?.Name || "Standard Stateroom"}`,
        itemImage: (cruise.Images && cruise.Images[0]) || "",
        clientEstimatedPrice: totalPrice,
        currency: cruise.Currency || "INR",
        startDate: sailDate,
        endDate: new Date(new Date(sailDate).getTime() + (cruise.DurationNights || 4) * 86400000)
          .toISOString()
          .split("T")[0],
        customerName: passengerName.trim(),
        customerEmail: passengerEmail.trim().toLowerCase(),
        customerPhone: passengerPhone.trim(),
        optionName: `${selectedCabin?.Name || "Stateroom"} (${selectedCabin?.Deck || "Deck 5"})`,
        guestsCount: guestCount,
        specialRequests: specialRequests.trim(),
        brandId: brandKey || "wanderly",
        userId: user.id,
      };

      const result = await createRealBooking(payload);
      setSavedBooking(result);
      setSuccessModal(true);
      showToast({
        type: "success",
        title: "Cruise Booked Successfully!",
        message: `Stateroom confirmed on ${cruise.ShipName || "the ship"}. Reference: ${result.bookingReference || result.referenceNumber}`,
      });
    } catch (err: any) {
      setBookingError(err?.message || "Booking reservation failed. Please verify connection and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading cruise itinerary...</Text>
      </View>
    );
  }

  if (!cruise) {
    return (
      <View style={[styles.centerContainer, { paddingTop: insets.top }]}>
        <Ionicons name="boat-outline" size={54} color="#94A3B8" />
        <Text style={styles.emptyTitle}>Cruise Voyage Not Found</Text>
        <Text style={styles.emptySubtitle}>The sailing could not be retrieved.</Text>
        <Pressable
          style={[styles.backHomeBtn, { backgroundColor: primary }]}
          onPress={() => router.replace("/cruises" as any)}
        >
          <Text style={styles.backHomeBtnText}>← Back to All Cruises</Text>
        </Pressable>
      </View>
    );
  }

  const cruiseId = cruise.Id || cruise.id;
  const title = cruise.Title || cruise.title;
  const subtitle = cruise.Subtitle || cruise.subtitle;
  const ship = cruise.ShipName || cruise.shipName || cruise.CruiseLine || cruise.cruiseLine;
  const departure = cruise.DeparturePort || cruise.departurePort;
  const nights = cruise.DurationNights || cruise.durationNights || 4;
  const days = cruise.DurationDays || cruise.durationDays || nights + 1;
  const images = (cruise.Images && cruise.Images.length > 0) ? cruise.Images : (cruise.images || []);
  const cabins = cruise.CabinTypes || cruise.cabinTypes || [];
  const itinerary = cruise.Itinerary || cruise.itinerary || [];
  const inclusions = cruise.Inclusions || cruise.inclusions || [];
  const wish = isWishlisted(cruiseId);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.iconCircle}>
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
        </Pressable>
        <Text style={styles.topBarTitle} numberOfLines={1}>
          {ship}
        </Text>
        <Pressable
          onPress={() =>
            toggleItemWishlist({
              id: cruiseId,
              title,
              subtitle,
              image: images[0] || "",
              price: `${cruise.Price || 38500}`,
              rating: cruise.Rating || 4.9,
              link: `/cruises/${cruiseId}`,
              location: cruise.City || cruise.city || "Cruise",
              type: "cruise",
            })
          }
          style={styles.iconCircle}
        >
          <Ionicons
            name={wish ? "heart" : "heart-outline"}
            size={20}
            color={wish ? "#EF4444" : "#0F172A"}
          />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero Image */}
        <View style={styles.imageGallery}>
          <Image
            source={{ uri: images[activeImageIdx] || images[0] }}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{nights} Nights / {days} Days</Text>
          </View>
          {images.length > 1 && (
            <View style={styles.imageThumbnails}>
              {images.map((img: string, idx: number) => (
                <Pressable
                  key={idx}
                  onPress={() => setActiveImageIdx(idx)}
                  style={[
                    styles.thumbnail,
                    activeImageIdx === idx && { borderColor: primary, borderWidth: 2 },
                  ]}
                >
                  <Image source={{ uri: img }} style={styles.thumbnailImg} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Voyage Overview */}
        <View style={styles.sectionCard}>
          <View style={styles.shipTagRow}>
            <FontAwesome5 name="ship" size={13} color={primary} />
            <Text style={[styles.shipTagText, { color: primary }]}>{ship}</Text>
            <View style={styles.vegTag}>
              <Text style={styles.vegTagText}>✓ Pure Veg & Jain Friendly</Text>
            </View>
          </View>
          <Text style={styles.titleText}>{title}</Text>
          <Text style={styles.subtitleText}>{subtitle}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={16} color="#64748B" />
              <View>
                <Text style={styles.metaLabel}>Departure Port</Text>
                <Text style={styles.metaValue}>{departure}</Text>
              </View>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#64748B" />
              <View>
                <Text style={styles.metaLabel}>Duration</Text>
                <Text style={styles.metaValue}>{nights} Nights / {days} Days</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cabin Types Selector */}
        {cabins.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Select Your Cabin Category</Text>
            <Text style={styles.sectionSubheading}>
              All cabin rates include all meals, shows, and taxes
            </Text>

            <View style={styles.cabinGrid}>
              {cabins.map((cab: any) => {
                const cabId = cab.Id || cab.id;
                const isSelected = selectedCabin && (selectedCabin.Id === cabId || selectedCabin.id === cabId);
                const cabPrice = Number(cab.PricePerPerson ?? cab.pricePerPerson ?? cruise.Price);

                return (
                  <Pressable
                    key={cabId}
                    onPress={() => setSelectedCabin(cab)}
                    style={[
                      styles.cabinCard,
                      isSelected && { borderColor: primary, backgroundColor: "#F0F9FF" },
                    ]}
                  >
                    <View style={styles.cabinCardHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cabinName}>{cab.Name || cab.name}</Text>
                        <Text style={styles.cabinMeta}>
                          {cab.Deck || cab.deck} • {cab.Size || cab.size} • {cab.Occupancy || cab.occupancy}
                        </Text>
                      </View>
                      <View style={styles.cabinPriceCol}>
                        <Text style={[styles.cabinPrice, { color: primary }]}>
                          {formatPrice(cabPrice)}
                        </Text>
                        <Text style={styles.cabinPriceLabel}>/ person</Text>
                      </View>
                    </View>

                    {cab.Amenities && (
                      <View style={styles.cabinAmenities}>
                        {cab.Amenities.slice(0, 3).map((amen: string, i: number) => (
                          <Text key={i} style={styles.cabinAmenityPill}>
                            ✓ {amen}
                          </Text>
                        ))}
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Port Itinerary */}
        {itinerary.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Cruise Itinerary</Text>
            <View style={styles.itineraryList}>
              {itinerary.map((it: any, idx: number) => (
                <View key={idx} style={styles.itineraryItem}>
                  <View style={[styles.itineraryDot, { backgroundColor: primary }]}>
                    <Text style={styles.itineraryDotText}>D{it.Day || it.day || idx + 1}</Text>
                  </View>
                  <View style={styles.itineraryContent}>
                    <Text style={styles.itineraryPort}>{it.Port || it.port}</Text>
                    <Text style={styles.itineraryTimes}>
                      Arrive: {it.Arrive || it.arrive} • Depart: {it.Depart || it.depart}
                    </Text>
                    {it.Activity && (
                      <Text style={styles.itineraryActivity}>{it.Activity || it.activity}</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Inclusions */}
        {inclusions.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>What's Included in Your Voyage</Text>
            {inclusions.map((inc: string, idx: number) => (
              <View key={idx} style={styles.inclusionRow}>
                <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
                <Text style={styles.inclusionText}>{inc}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Booking Form Card */}
        <View style={[styles.sectionCard, styles.bookingBox]}>
          <Text style={styles.sectionHeading}>Reserve Stateroom</Text>
          <Text style={styles.sectionSubheading}>
            Instant confirmation with official {branding.name || "cruise"} boarding voucher
          </Text>

          {/* Sailing Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Sailing Embarkation Date:</Text>
            <TextInput
              value={sailDate}
              onChangeText={setSailDate}
              placeholder="YYYY-MM-DD"
              style={styles.input}
            />
          </View>

          {/* Guest Count */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Travelers / Guests:</Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setGuestCount(Math.max(1, guestCount - 1))}
                style={styles.stepperBtn}
              >
                <Text style={styles.stepperBtnText}>-</Text>
              </Pressable>
              <Text style={styles.stepperValue}>{guestCount} Guests</Text>
              <Pressable
                onPress={() => setGuestCount(Math.min(8, guestCount + 1))}
                style={styles.stepperBtn}
              >
                <Text style={styles.stepperBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          {/* Passenger Information */}
          {!isAuthenticated && (
            <View style={styles.loginBanner}>
              <Text style={styles.loginBannerIcon}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.loginBannerTitle}>Login Required</Text>
                <Text style={styles.loginBannerDesc}>
                  Please log in to your {branding.name || "travel"} account to book this luxury cruise vacation.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Primary Passenger Full Name *</Text>
            <TextInput
              value={passengerName}
              onChangeText={setPassengerName}
              placeholder="Full Name as per Passport"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address (for QR tickets) *</Text>
            <TextInput
              value={passengerEmail}
              onChangeText={setPassengerEmail}
              placeholder="name@example.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>WhatsApp / Mobile Number *</Text>
            <TextInput
              value={passengerPhone}
              onChangeText={setPassengerPhone}
              placeholder="+91 98765 43210"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Dietary & Special Requests</Text>
            <TextInput
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="e.g. Pure Veg Jain buffet, anniversary cake"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
          </View>

          {/* Pricing Summary */}
          <View style={styles.priceSummaryBox}>
            <View style={styles.priceSummaryRow}>
              <Text style={styles.summaryLabel}>
                {selectedCabin?.Name || "Stateroom"} × {guestCount} Guests
              </Text>
              <Text style={styles.summaryValue}>{formatPrice(totalPrice)}</Text>
            </View>
            <View style={styles.priceSummaryRow}>
              <Text style={styles.summaryLabel}>Port Taxes & Gratuities</Text>
              <Text style={[styles.summaryValue, { color: "#16A34A" }]}>Included</Text>
            </View>
            <View style={[styles.priceSummaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Payable</Text>
              <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
            </View>
          </View>

          {bookingError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {bookingError}</Text>
            </View>
          )}

          <Pressable
            style={[styles.confirmBtn, { backgroundColor: primary }]}
            onPress={handleBookNow}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Text style={styles.confirmBtnText}>
                  {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Confirm Stateroom & Get Tickets"}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          {brandKey !== "mytravel" && (
            <View style={styles.securityNotes}>
              <Text style={styles.securityText}>🔒 256-Bit SSL Instant QR Ticketing</Text>
              <Text style={styles.securityText}>Real SQL Server Database Persistence</Text>
            </View>
          )}

          {/* Related Cruises Section (Dynamic from SQL Server) */}
          {relatedCruises.length > 0 && (
            <View style={styles.relatedSection}>
              <View style={styles.relatedHeaderRow}>
                <Text style={styles.relatedSectionTitle}>Similar Cruise Itineraries</Text>
                <Pressable onPress={() => router.push("/cruises" as never)}>
                  <Text style={[styles.seeAllText, { color: primary }]}>View All</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedScrollContent}
              >
                {relatedCruises.map((rel) => {
                  const relImg =
                    rel.Images?.[0] ||
                    rel.HeroImage ||
                    "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=600&q=80";
                  const startingFare = rel.PriceFrom ?? rel.Price ?? 24999;
                  const port = rel.DeparturePort || "Singapore";

                  return (
                    <Pressable
                      key={rel.Id || rel.id}
                      style={styles.relatedCard}
                      onPress={() => router.push(`/cruises/${rel.Id || rel.id}` as never)}
                    >
                      <Image source={{ uri: relImg }} style={styles.relatedCardImage} contentFit="cover" />
                      <View style={styles.relatedCardBody}>
                        <Text style={styles.relatedCardPort}>⚓ {port}</Text>
                        <Text style={styles.relatedCardTitle} numberOfLines={2}>
                          {rel.Title || rel.ShipName}
                        </Text>
                        <Text style={styles.relatedCardShip}>🚢 {rel.ShipName || "Luxury Liner"}</Text>
                        <View style={styles.relatedCardPriceRow}>
                          <Text style={styles.relatedCardPriceLabel}>From</Text>
                          <Text style={styles.relatedCardPrice}>
                            {formatPrice(startingFare)}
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

      {/* Confirmation Modal */}
      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalSuccessIcon}>
              <Ionicons name="checkmark-circle" size={48} color="#16A34A" />
            </View>
            <Text style={styles.modalTitle}>Stateroom Reserved!</Text>
            <Text style={styles.modalSubtitle}>
              Your cruise booking has been confirmed with {branding.name || "us"}.
            </Text>

            {savedBooking && (
              <View style={styles.voucherBox}>
                <Text style={styles.voucherRef}>
                  Reference: {savedBooking.bookingReference || savedBooking.referenceNumber}
                </Text>
                <Text style={styles.voucherShip}>{ship}</Text>
                <Text style={styles.voucherCabin}>
                  Cabin: {selectedCabin?.Name || "Standard"} • {guestCount} Guests
                </Text>
                <Text style={styles.voucherDate}>Embarkation Date: {sailDate}</Text>
                <Text style={styles.voucherAmount}>
                  Total Paid: {formatPrice(savedBooking.totalPrice || totalPrice)}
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    maxWidth: "70%",
    textAlign: "center",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageGallery: {
    position: "relative",
    width: "100%",
    height: 240,
    backgroundColor: "#0F172A",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  heroBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  imageThumbnails: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    gap: 8,
  },
  thumbnail: {
    width: 48,
    height: 34,
    borderRadius: 6,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  thumbnailImg: {
    width: "100%",
    height: "100%",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  shipTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  shipTagText: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  vegTag: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: "auto",
  },
  vegTagText: {
    color: "#166534",
    fontSize: 10,
    fontWeight: "700",
  },
  titleText: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    lineHeight: 24,
  },
  subtitleText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  metaLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  metaValue: {
    fontSize: 12,
    color: "#0F172A",
    fontWeight: "700",
    marginTop: 1,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  sectionSubheading: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 14,
  },
  cabinGrid: {
    gap: 10,
  },
  cabinCard: {
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#FFFFFF",
  },
  cabinCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cabinName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  cabinMeta: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  cabinPriceCol: {
    alignItems: "flex-end",
  },
  cabinPrice: {
    fontSize: 16,
    fontWeight: "900",
  },
  cabinPriceLabel: {
    fontSize: 10,
    color: "#94A3B8",
  },
  cabinAmenities: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  cabinAmenityPill: {
    fontSize: 10,
    color: "#475569",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontWeight: "600",
  },
  itineraryList: {
    gap: 12,
    marginTop: 8,
  },
  itineraryItem: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  itineraryDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  itineraryDotText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  itineraryContent: {
    flex: 1,
  },
  itineraryPort: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  itineraryTimes: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  itineraryActivity: {
    fontSize: 11,
    color: "#475569",
    marginTop: 2,
    fontStyle: "italic",
  },
  inclusionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  inclusionText: {
    fontSize: 12,
    color: "#334155",
    flex: 1,
  },
  bookingBox: {
    borderColor: "#BAE6FD",
    backgroundColor: "#F0F9FF",
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 5,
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
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    overflow: "hidden",
  },
  stepperBtn: {
    width: 44,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
  },
  stepperBtnText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  stepperValue: {
    flex: 1,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  priceSummaryBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  priceSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: "#64748B",
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
    marginTop: 4,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0284c7",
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
    ...Platform.select({
      web: { boxShadow: "0 4px 12px rgba(2,132,199,0.3)" },
      default: { elevation: 3 },
    }),
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  securityNotes: {
    alignItems: "center",
    marginTop: 12,
    gap: 2,
  },
  securityText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "500",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 10,
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  backHomeBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backHomeBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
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
    ...Platform.select({
      web: { boxShadow: "0 10px 30px rgba(0,0,0,0.2)" },
      default: { elevation: 10 },
    }),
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
  voucherShip: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  voucherCabin: {
    fontSize: 12,
    color: "#475569",
  },
  voucherDate: {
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
  relatedCardPort: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0284C7",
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
  relatedCardShip: {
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
