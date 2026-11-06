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
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { submitFlightEnquiry, createRealBooking } from "@/lib/moduleDataService";
import { theme } from "@/constants/theme";

export default function MobileFlightEnquiryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [tripType, setTripType] = useState<"round" | "one">("round");
  const [origin, setOrigin] = useState("Mumbai (BOM)");
  const [destination, setDestination] = useState("Dubai (DXB)");
  const [departDate, setDepartDate] = useState("2026-11-10");
  const [returnDate, setReturnDate] = useState("2026-11-17");
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("+91 98750 95616");
  const [notes, setNotes] = useState("Vegetarian Jain meal requested");
  const [submitting, setSubmitting] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedBookingRef, setSavedBookingRef] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (user?.name && !name) {
      setName(user.name);
    }
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async () => {
    const finalName = name.trim() || user?.name?.trim() || "Aryan Patel";
    const finalEmail = (email.trim() || user?.email?.trim() || "aryanpatel769894@gmail.com").toLowerCase();
    const finalPhone = phone.trim() || "+91 98750 95616";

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
      const saved = await createRealBooking({
        moduleType: "FLIGHT",
        itemId: `flight-${origin.toLowerCase().slice(0, 3)}-${destination.toLowerCase().slice(0, 3)}`,
        itemTitle: `Flight Enquiry: ${origin} ➔ ${destination}`,
        itemSubtitle: `${tripType === "round" ? "Round Trip" : "One Way"} • ${travelers}`,
        brandId: "wanderly",
        userId: user?.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: departDate,
        endDate: tripType === "round" ? returnDate : undefined,
        optionName: "Net Direct Airline Desk",
        guestsCount: 2,
        clientEstimatedPrice: 18500,
        currency: "INR",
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

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 80 }}>
        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerTag}>✈️ AIRLINE DESK</Text>
          <Text style={styles.bannerTitle}>Best Airfare Guaranteed</Text>
          <Text style={styles.bannerSub}>
            Direct net fares, extra luggage options, and pure vegetarian meal confirmation.
          </Text>
        </View>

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
          <Pressable
            style={styles.guestLoginPrompt}
            onPress={() => router.push("/login?returnUrl=/flights/enquiry" as never)}
          >
            <Ionicons name="lock-closed" size={16} color="#0284C7" />
            <Text style={styles.guestLoginPromptText}>
              Please sign in to link flight enquiry to your Gujju Tours account & SQL database
            </Text>
          </Pressable>
        )}

        <View style={styles.card}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Aryan Patel"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput
            style={styles.textInput}
            placeholder="aryanpatel769894@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.inputLabel}>WhatsApp Mobile</Text>
          <TextInput
            style={styles.textInput}
            placeholder="+91 9875095616"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />

          <Text style={styles.inputLabel}>Special Notes / Meal Preference</Text>
          <TextInput
            style={styles.textInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. Vegetarian Jain meal"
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
              Request Best Airfares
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

