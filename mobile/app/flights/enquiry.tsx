import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { submitFlightEnquiry } from "@/lib/moduleDataService";
import { theme } from "@/constants/theme";

export default function MobileFlightEnquiryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { branding, primaryColor, brandKey } = useBrandConfig();

  const [tripType, setTripType] = useState<"round" | "one">("round");
  const [origin, setOrigin] = useState("Mumbai (BOM)");
  const [destination, setDestination] = useState("Dubai (DXB)");
  const [departDate, setDepartDate] = useState("2026-11-10");
  const [returnDate, setReturnDate] = useState("2026-11-17");
  const [travelers, setTravelers] = useState("2 Adults, Economy");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("Vegetarian Jain meal requested");
  const [submitting, setSubmitting] = useState(false);

  const primary = primaryColor || theme.colors.teal;

  const handleSubmit = async () => {
    if (!name || !phone) {
      Alert.alert("Details Required", "Please enter passenger name and phone number.");
      return;
    }
    setSubmitting(true);
    await submitFlightEnquiry({
      BrandId: brandKey || "wanderly",
      PassengerName: name,
      Email: "guest@gujjutours.com",
      Phone: phone,
      Origin: origin,
      Destination: destination,
      DepartureDate: departDate,
      ReturnDate: tripType === "round" ? returnDate : undefined,
      Travelers: travelers,
      CabinClass: "Economy",
      Notes: notes,
    });
    setSubmitting(false);

    Alert.alert(
      "Flight Enquiry Logged!",
      `Your airfare inquiry from ${origin} to ${destination} has been sent to our ticketing team. We will WhatsApp you best wholesale fares shortly!`,
      [{ text: "OK", onPress: () => router.back() }]
    );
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
        <View style={styles.card}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Aryan Patel"
            value={name}
            onChangeText={setName}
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
          <Text style={styles.submitBtnText}>
            {submitting ? "Sending Request..." : "Request Best Airfares"}
          </Text>
        </Pressable>
      </ScrollView>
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
});

