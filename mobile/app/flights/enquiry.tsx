import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import {
  getFlightOffers,
  submitFlightEnquiry,
  createRealBooking,
} from "@/lib/moduleDataService";
import { theme } from "@/constants/theme";

export default function MobileFlightEnquiryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ destination?: string; origin?: string }>();
  const insets = useSafeAreaInsets();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const isTechnoheaven = brandKey === "mytravel";

  const [tripType, setTripType] = useState<"round" | "one">("round");
  const [origin, setOrigin] = useState(
    params.origin?.trim() || (isTechnoheaven ? "Dubai (DXB)" : "Mumbai (BOM)")
  );
  const [destination, setDestination] = useState(
    params.destination?.trim() || (isTechnoheaven ? "Edinburgh (EDI)" : "Dubai (DXB)")
  );
  const [departDate, setDepartDate] = useState("2026-11-10");
  const [returnDate, setReturnDate] = useState("2026-11-17");
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(isTechnoheaven ? "" : "+91 98750 95616");
  const [notes, setNotes] = useState(
    isTechnoheaven ? "Window seat preference" : "Vegetarian Jain meal requested"
  );
  const [flightOffers, setFlightOffers] = useState<any[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedBookingRef, setSavedBookingRef] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    let mounted = true;
    getFlightOffers(brandKey || "wanderly")
      .then((offers) => {
        if (mounted && Array.isArray(offers)) {
          setFlightOffers(offers);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [brandKey]);

  const filteredOffers = React.useMemo(() => {
    if (!flightOffers.length) return [];
    const q = destination.trim().toLowerCase();
    if (!q) return flightOffers;
    const matched = flightOffers.filter(
      (f) =>
        (f.DestinationCity || "").toLowerCase().includes(q) ||
        (f.OriginCity || "").toLowerCase().includes(q) ||
        (f.Airline || "").toLowerCase().includes(q)
    );
    return matched.length > 0 ? matched : flightOffers;
  }, [flightOffers, destination]);

  useEffect(() => {
    if (user?.name && !name) {
      setName(user.name);
    }
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!isAuthenticated || !user) {
      router.push("/login?returnUrl=/flights/enquiry" as never);
      return;
    }

    const finalName = name.trim() || user.name || "";
    const finalEmail = (email.trim() || user.email || "").toLowerCase();
    const finalPhone = phone.trim() || (user as any).phone || "";

    if (!finalName || !finalEmail || !finalPhone) {
      Alert.alert("Details Required", "Please enter passenger name, valid email, and phone number.");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Submit enquiry
      try {
        await submitFlightEnquiry({
          BrandId: brandKey || "wanderly",
          PassengerName: finalName,
          Email: finalEmail,
          Phone: finalPhone,
          Origin: origin,
          Destination: destination,
          DepartureDate: departDate,
          ReturnDate: tripType === "round" ? returnDate : undefined,
          Travelers: travelers,
          CabinClass: "Economy",
          Notes: notes,
        });
      } catch {}

      // 2. Also register official flight booking in database
      const unitPrice = isTechnoheaven
        ? Number(selectedOffer?.Price || 540)
        : 18500;
      const saved = await createRealBooking({
        moduleType: "FLIGHT",
        itemId:
          (isTechnoheaven && selectedOffer?.Id) ||
          `flight-${origin.toLowerCase().slice(0, 3)}-${destination.toLowerCase().slice(0, 3)}`,
        itemTitle: `Flight Enquiry: ${origin} ➔ ${destination}`,
        itemSubtitle: `${tripType === "round" ? "Round Trip" : "One Way"} • ${travelers}${
          selectedOffer?.Airline ? ` • ${selectedOffer.Airline}` : ""
        }`,
        brandId: isTechnoheaven ? "mytravel" : "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: departDate,
        endDate: tripType === "round" ? returnDate : undefined,
        optionName: isTechnoheaven ? "Technoheaven Partner Fare Desk" : "Net Direct Airline Desk",
        guestsCount: 2,
        clientEstimatedPrice: unitPrice,
        currency: isTechnoheaven ? "USD" : "INR",
        bookingDetailsJson: JSON.stringify({ origin, destination, tripType, notes }),
      });

      const ref = saved.bookingReference || saved.BookingReference || saved.id || "GT-FLI-CONFIRMED";
      setSavedBookingRef(ref);
      showToast(`Flight booking enquiry saved! Ref: ${ref}`, "success");
      setSuccessModalVisible(true);
    } catch (err: any) {
      Alert.alert("Notice", err?.message || "Could not register flight inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#0f172a" />
        </Pressable>
        <Text style={styles.headerTitle}>Flight Enquiry</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 80,
          maxWidth: 960,
          width: "100%",
          alignSelf: "center",
        }}
      >
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerTag}>
            {isTechnoheaven ? "✈️ GLOBAL AIRLINE DESK" : "✈️ AIRLINE DESK"}
          </Text>
          <Text style={styles.bannerTitle}>Best Airfare Guaranteed</Text>
          <Text style={styles.bannerSub}>
            {isTechnoheaven
              ? "Verified global carrier fares, flexible multi-city connections, and instant voucher support."
              : "Direct net fares, extra luggage options, and pure vegetarian meal confirmation."}
          </Text>
        </View>

        {filteredOffers.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <Text style={styles.sectionHeader}>Available Partner Fares</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {filteredOffers.map((offer, idx) => {
                const isSelected = selectedOffer?.Id === offer.Id;
                return (
                  <Pressable
                    key={offer.Id || idx}
                    onPress={() => {
                      setSelectedOffer(offer);
                      if (offer.OriginCity) setOrigin(offer.OriginCity);
                      if (offer.DestinationCity) setDestination(offer.DestinationCity);
                    }}
                    style={[
                      styles.fareCard,
                      isSelected && { borderColor: primary, backgroundColor: "#ecfeff" },
                    ]}
                  >
                    <Text style={styles.fareAirline}>
                      {offer.Airline} • {offer.FlightNumber}
                    </Text>
                    <Text style={styles.fareRoute}>
                      {offer.OriginCity} → {offer.DestinationCity}
                    </Text>
                    <Text style={styles.fareMeta}>
                      {offer.Stops || "Direct"} • {offer.Duration}
                    </Text>
                    <Text style={[styles.farePrice, { color: primary }]}>
                      ${offer.Price || 540} {offer.Currency || "USD"}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Trip Type Tabs */}
        <View style={styles.tabsRow}>
          <Pressable
            style={[styles.tabBtn, tripType === "round" && styles.tabBtnActive]}
            onPress={() => setTripType("round")}
          >
            <Text style={[styles.tabText, tripType === "round" && styles.tabTextActive]}>Round Trip</Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tripType === "one" && styles.tabBtnActive]}
            onPress={() => setTripType("one")}
          >
            <Text style={[styles.tabText, tripType === "one" && styles.tabTextActive]}>One Way</Text>
          </Pressable>
        </View>

        {/* Flight Route Inputs */}
        <View style={styles.card}>
          <Text style={styles.inputLabel}>From (Origin)</Text>
          <TextInput
            style={styles.textInput}
            value={origin}
            onChangeText={setOrigin}
            placeholder="e.g. Mumbai (BOM)"
          />

          <Text style={styles.inputLabel}>To (Destination)</Text>
          <TextInput
            style={styles.textInput}
            value={destination}
            onChangeText={setDestination}
            placeholder="e.g. Dubai (DXB)"
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Departure Date</Text>
              <TextInput
                style={styles.textInput}
                value={departDate}
                onChangeText={setDepartDate}
              />
            </View>
            {tripType === "round" && (
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Return Date</Text>
                <TextInput
                  style={styles.textInput}
                  value={returnDate}
                  onChangeText={setReturnDate}
                />
              </View>
            )}
          </View>

          <Text style={styles.inputLabel}>Travelers & Class</Text>
          <TextInput
            style={styles.textInput}
            value={travelers}
            onChangeText={setTravelers}
          />
        </View>

        {/* Passenger Information */}
        <Text style={styles.sectionHeader}>Passenger Information</Text>

        {!isAuthenticated && (
          <View style={styles.loginBanner}>
            <Text style={styles.loginBannerIcon}>🔒</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.loginBannerTitle}>Login Required</Text>
              <Text style={styles.loginBannerDesc}>
                Please log in to your {isTechnoheaven ? "Technoheaven" : "Gujju Tours"} account to submit this flight enquiry.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Full Name as per Passport"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput
            style={styles.textInput}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.inputLabel}>WhatsApp Mobile</Text>
          <TextInput
            style={styles.textInput}
            placeholder={isTechnoheaven ? "+971 50 123 4567" : "+91 98765 43210"}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.inputLabel}>Special Notes / Meal Preference</Text>
          <TextInput
            style={styles.textInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={
              isTechnoheaven ? "e.g. Window seat, dietary meal" : "e.g. Vegetarian Jain meal"
            }
          />
        </View>

        <Pressable
          style={[styles.submitBtn, { backgroundColor: primary }, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              {!isAuthenticated
                ? `🔒 Sign In to Book with ${isTechnoheaven ? "Technoheaven" : "Gujju Tours"}`
                : "Request Best Airfares"}
            </Text>
          )}
        </Pressable>
      </ScrollView>

      {/* Booking Success Modal */}
      <Modal visible={successModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.successModalCard}>
            <View style={styles.successCheckCircle}>
              <Ionicons name="checkmark" size={32} color="#FFFFFF" />
            </View>
            <Text style={styles.successModalTitle}>Flight Request Saved!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your flight enquiry has been saved to the database. Our ticketing desk will verify wholesale net fares and reach out via WhatsApp.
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
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderColor: "#e2e8f0" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#0f172a" },
  banner: { backgroundColor: "#0f172a", borderRadius: 20, padding: 18, marginBottom: 16 },
  bannerTag: { fontSize: 10, fontWeight: "900", color: "#38bdf8", letterSpacing: 1 },
  bannerTitle: { fontSize: 20, fontWeight: "900", color: "#fff", marginTop: 4 },
  bannerSub: { fontSize: 12, color: "#94a3b8", marginTop: 4, lineHeight: 18 },
  tabsRow: { flexDirection: "row", backgroundColor: "#e2e8f0", borderRadius: 12, padding: 4, marginBottom: 16 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 8 },
  tabBtnActive: { backgroundColor: "#fff" },
  tabText: { fontSize: 12, fontWeight: "600", color: "#64748b" },
  tabTextActive: { color: "#0f172a", fontWeight: "bold" },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#e2e8f0", marginBottom: 16 },
  inputLabel: { fontSize: 11, fontWeight: "bold", color: "#475569", textTransform: "uppercase", marginBottom: 4 },
  textInput: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 12, color: "#0f172a" },
  row: { flexDirection: "row", gap: 10 },
  sectionHeader: { fontSize: 15, fontWeight: "bold", color: "#0f172a", marginBottom: 8 },
  submitBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 8 },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  fareCard: {
    width: 220,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
  },
  fareAirline: { fontSize: 11, fontWeight: "700", color: "#64748b" },
  fareRoute: { fontSize: 13, fontWeight: "800", color: "#0f172a", marginTop: 4 },
  fareMeta: { fontSize: 11, color: "#64748b", marginTop: 2 },
  farePrice: { fontSize: 15, fontWeight: "900", marginTop: 6 },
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

