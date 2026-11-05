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
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { getVisaById } from "@/lib/moduleDataService";
import type { VisaDetail, VisaTypeDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileVisaDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();

  const [visa, setVisa] = useState<VisaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<VisaTypeDetail | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [phone, setPhone] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    getVisaById(id)
      .then((data) => {
        if (isMounted) {
          setVisa(data);
          if (data && data.VisaTypes.length > 0) {
            setSelectedType(data.VisaTypes[0]);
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

  const handleApply = () => {
    if (!applicantName || !passportNumber || !phone) {
      Alert.alert("Details Required", "Please fill in all applicant information.");
      return;
    }
    Alert.alert(
      "Visa Application Logged!",
      `E-Visa request for ${applicantName} (${selectedType?.Name}) received! Our visa desk will verify your passport documents.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={primary} />
        <Text style={styles.loadingText}>Loading visa requirements...</Text>
      </View>
    );
  }

  if (!visa) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundTitle}>Visa Service Not Found</Text>
        <Pressable style={[styles.backBtn, { backgroundColor: primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={styles.heroWrapper}>
          <Image source={{ uri: visa.HeroImage }} style={styles.heroImage} contentFit="cover" />
          <Pressable style={[styles.backIconBtn, { top: insets.top + 10 }]} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.wishlistIconBtn, { top: insets.top + 10 }]}
            onPress={() => {
              toggleItemWishlist({
                id: visa.Id,
                type: "visa",
                title: visa.Title,
                subtitle: `${visa.Country} • ${selectedType?.Name || "Visa"}`,
                image: visa.HeroImage || "",
                price: selectedType?.Fees,
                rating: 4.9,
                link: `/visas/${visa.Id}`,
                location: visa.Country,
              });
            }}
          >
            <Ionicons
              name={isWishlisted(visa.Id) ? "heart" : "heart-outline"}
              size={22}
              color={isWishlisted(visa.Id) ? "#ef4444" : "#fff"}
            />
          </Pressable>
          <View style={styles.heroBadgeRow}>
            <View style={styles.approvalBadge}>
              <Text style={styles.approvalBadgeText}>✓ {visa.SuccessRate}% Approval Rate</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryText}>Official E-Visa Assistance</Text>
          <Text style={styles.title}>{visa.Title}</Text>
          <Text style={styles.desc}>{visa.Description}</Text>

          {/* Visa Types */}
          <Text style={styles.sectionHeader}>Select Visa Type</Text>
          {visa.VisaTypes.map((vt) => {
            const isSelected = selectedType?.Name === vt.Name;
            return (
              <Pressable
                key={vt.Name}
                style={[
                  styles.visaTypeCard,
                  isSelected && { borderColor: primary, borderWidth: 2, backgroundColor: "#f0fdfa" },
                ]}
                onPress={() => setSelectedType(vt)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.vtName}>{vt.Name}</Text>
                  <Text style={styles.vtMeta}>⏱ {vt.ProcessingTime} • Stay: {vt.StayDuration}</Text>
                </View>
                <Text style={styles.vtFee}>{vt.Currency || "₹"} {Number(vt.Fees ?? (vt as any).fees ?? 0).toLocaleString()}</Text>
              </Pressable>
            );
          })}

          {/* Documents Required */}
          <Text style={styles.sectionHeader}>Documents Required</Text>
          <View style={styles.docCard}>
            {visa.DocumentsRequired.map((doc, idx) => (
              <View key={idx} style={styles.docRow}>
                <Ionicons name="document-text-outline" size={16} color={primary} />
                <Text style={styles.docText}>{doc}</Text>
              </View>
            ))}
          </View>

          {/* Applicant Info */}
          <Text style={styles.sectionHeader}>Applicant Details</Text>
          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Applicant Full Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="As per Passport"
              value={applicantName}
              onChangeText={setApplicantName}
            />
            <Text style={styles.inputLabel}>Passport Number</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Z1234567"
              autoCapitalize="characters"
              value={passportNumber}
              onChangeText={setPassportNumber}
            />
            <Text style={styles.inputLabel}>WhatsApp Phone</Text>
            <TextInput
              style={styles.textInput}
              placeholder="+91 9875095616"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>{selectedType?.Name}</Text>
          <Text style={styles.bottomBarPrice}>
            {selectedType?.Currency || "₹"} {Number(selectedType?.Fees ?? (selectedType as any)?.fees ?? 0).toLocaleString()}
          </Text>
        </View>
        <Pressable style={[styles.bottomBarBtn, { backgroundColor: primary }]} onPress={handleApply}>
          <Text style={styles.bottomBarBtnText}>Apply E-Visa</Text>
        </Pressable>
      </View>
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
  heroBadgeRow: { position: "absolute", bottom: 12, left: 16 },
  approvalBadge: { backgroundColor: "#10b981", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  approvalBadgeText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  body: { padding: 16 },
  categoryText: { fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" },
  title: { fontSize: 22, fontWeight: "900", color: "#0f172a", marginTop: 4 },
  desc: { fontSize: 13, color: "#64748b", marginTop: 4, lineHeight: 18 },
  sectionHeader: { fontSize: 16, fontWeight: "bold", color: "#0f172a", marginTop: 22, marginBottom: 10 },
  visaTypeCard: { backgroundColor: "#fff", borderRadius: 14, padding: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  vtName: { fontSize: 13, fontWeight: "bold", color: "#0f172a" },
  vtMeta: { fontSize: 11, color: "#64748b", marginTop: 2 },
  vtFee: { fontSize: 16, fontWeight: "900", color: "#0f172a" },
  docCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  docRow: { flexDirection: "row", gap: 10, alignItems: "center", marginBottom: 8 },
  docText: { fontSize: 12, color: "#334155", flex: 1 },
  formCard: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#e2e8f0" },
  inputLabel: { fontSize: 11, fontWeight: "bold", color: "#475569", textTransform: "uppercase", marginBottom: 4 },
  textInput: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 12, color: "#0f172a" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bottomBarLabel: { fontSize: 12, fontWeight: "bold", color: "#475569" },
  bottomBarPrice: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  bottomBarBtn: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  bottomBarBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});

