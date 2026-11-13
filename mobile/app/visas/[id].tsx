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
import { getVisaById, getVisas, createRealBooking } from "@/lib/moduleDataService";
import type { VisaDetail, VisaTypeDetail } from "@/data/detailedModuleData";
import { theme } from "@/constants/theme";

export default function MobileVisaDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { branding, primaryColor, brandKey } = useBrandConfig();
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { formatPrice } = useLocalization();

  const [visa, setVisa] = useState<VisaDetail | null>(null);
  const [relatedVisas, setRelatedVisas] = useState<VisaDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedType, setSelectedType] = useState<VisaTypeDetail | null>(null);
  const [applicantName, setApplicantName] = useState(user?.name || "");
  const [applicantEmail, setApplicantEmail] = useState(user?.email || "");
  const [passportNumber, setPassportNumber] = useState("");
  const [phone, setPhone] = useState((user as any)?.phone || "");
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [savedBookingRef, setSavedBookingRef] = useState("");

  const primary = primaryColor || theme.colors.teal;

  useEffect(() => {
    if (user?.name && !applicantName) {
      setApplicantName(user.name);
    }
    if (user?.email && !applicantEmail) {
      setApplicantEmail(user.email);
    }
    if ((user as any)?.phone && !phone) {
      setPhone((user as any).phone);
    }
  }, [user]);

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

    getVisas(brandKey || undefined)
      .then((all) => {
        if (isMounted && Array.isArray(all)) {
          setRelatedVisas(all.filter((v) => (v.Id || v.id) !== id).slice(0, 4));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [id, brandKey]);

  const handleApply = async () => {
    if (!isAuthenticated || !user) {
      router.push(`/login?returnUrl=/visas/${id}` as never);
      return;
    }

    const finalName = applicantName.trim() || user.name || "";
    const finalEmail = (applicantEmail.trim() || user.email || "").toLowerCase();
    const finalPhone = phone.trim() || (user as any).phone || "";
    const finalPassport = passportNumber.trim().toUpperCase();

    if (!finalName || !finalEmail || !finalPhone || !finalPassport) {
      Alert.alert("Details Required", "Please enter applicant name, valid email, contact phone, and passport number.");
      return;
    }

    setBookingLoading(true);
    try {
      const fee = Number(selectedType?.Fees ?? (selectedType as any)?.fees ?? 5500);
      const saved = await createRealBooking({
        moduleType: "VISA",
        itemId: visa?.Id || id,
        itemTitle: visa?.Title || "Tourist E-Visa Application",
        itemSubtitle: `${selectedType?.Name || "Standard E-Visa"} • Passport: ${finalPassport}`,
        itemImage: visa?.HeroImage || (visa as any)?.Images?.[0] || (visa as any)?.BannerUrl || (visa as any)?.Image || "",
        brandId: brandKey || "wanderly",
        userId: user.id,
        customerName: finalName,
        customerEmail: finalEmail,
        customerPhone: finalPhone,
        startDate: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0],
        optionName: selectedType?.Name || "Tourist E-Visa",
        guestsCount: 1,
        adultsCount: 1,
        clientEstimatedPrice: fee,
        currency: selectedType?.Currency || "INR",
        bookingDetailsJson: JSON.stringify({ passportNumber: finalPassport, speed: selectedType?.ProcessingTime }),
      });

      const ref = saved.bookingReference || saved.BookingReference || saved.id || "GT-VIS-CONFIRMED";
      setSavedBookingRef(ref);
      showToast(`Visa application submitted! Ref: ${ref}`, "success");
      setSuccessModalVisible(true);
    } catch (err: any) {
      Alert.alert("Application Notice", err?.message || "Could not complete visa application.");
    } finally {
      setBookingLoading(false);
    }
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

  const visaImages = (visa as any).Images && (visa as any).Images.length > 0 ? (visa as any).Images : [visa.HeroImage];

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroWrapper}>
            <Image source={{ uri: visaImages[activeImageIdx] || visaImages[0] }} style={styles.heroImage} contentFit="cover" />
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
                  image: visaImages[0] || "",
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

          {visaImages.length > 1 && (
            <View style={styles.thumbnailRow}>
              {visaImages.map((img: string, idx: number) => (
                <Pressable
                  key={idx}
                  onPress={() => setActiveImageIdx(idx)}
                  style={[
                    styles.thumbnailBtn,
                    activeImageIdx === idx && { borderColor: primary, borderWidth: 2 },
                  ]}
                >
                  <Image source={{ uri: img }} style={styles.thumbnailImg} contentFit="cover" />
                </Pressable>
              ))}
            </View>
          )}

          <View style={styles.body}>
            <Text style={styles.categoryText}>Official E-Visa Assistance</Text>
            <Text style={styles.title}>{visa.Title}</Text>
            <Text style={styles.desc}>{visa.Description}</Text>

            {/* Visa Types */}
            {visa.VisaTypes && visa.VisaTypes.length > 0 && (
              <>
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
              </>
            )}

            {/* Documents Required */}
            {visa.DocumentsRequired && visa.DocumentsRequired.length > 0 && (
              <>
                <Text style={styles.sectionHeader}>Documents Required</Text>
                <View style={styles.docCard}>
                  {visa.DocumentsRequired.map((doc, idx) => (
                    <View key={idx} style={styles.docRow}>
                      <Ionicons name="document-text-outline" size={16} color={primary} />
                      <Text style={styles.docText}>{doc}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Applicant Info */}
            <Text style={styles.sectionHeader}>Applicant Details</Text>

            {!isAuthenticated && (
              <View style={styles.loginBanner}>
                <Text style={styles.loginBannerIcon}>🔒</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.loginBannerTitle}>Login Required</Text>
                  <Text style={styles.loginBannerDesc}>
                    Please log in to your {branding.name || "travel"} account to apply for this tourist visa.
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Applicant Full Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="As per Passport"
                value={applicantName}
                onChangeText={setApplicantName}
              />

              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                style={styles.textInput}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={applicantEmail}
                onChangeText={setApplicantEmail}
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
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            {/* Related Visas Section (Dynamic from SQL Server) */}
            {relatedVisas.length > 0 && (
              <View style={styles.relatedSection}>
                <View style={styles.relatedHeaderRow}>
                  <Text style={styles.relatedSectionTitle}>Explore Other Visas</Text>
                  <Pressable onPress={() => router.push("/visas" as never)}>
                    <Text style={[styles.seeAllText, { color: primary }]}>View All</Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.relatedScrollContent}
                >
                  {relatedVisas.map((rel) => {
                    const relImg =
                      rel.HeroImage ||
                      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80";
                    const startingFee = rel.VisaTypes?.[0]?.Fees || 3000;
                    const processing = rel.VisaTypes?.[0]?.ProcessingTime || "3-5 Working Days";

                    return (
                      <Pressable
                        key={rel.Id || rel.id}
                        style={styles.relatedCard}
                        onPress={() => router.push(`/visas/${rel.Id || rel.id}` as never)}
                      >
                        <Image source={{ uri: relImg }} style={styles.relatedCardImage} contentFit="cover" />
                        <View style={styles.relatedCardBody}>
                          <Text style={styles.relatedCardCountry}>{rel.Country}</Text>
                          <Text style={styles.relatedCardTitle} numberOfLines={2}>
                            {rel.Title}
                          </Text>
                          <Text style={styles.relatedCardMeta}>⏱️ {processing}</Text>
                          <View style={styles.relatedCardPriceRow}>
                            <Text style={styles.relatedCardPriceLabel}>Fee</Text>
                            <Text style={styles.relatedCardPrice}>
                              {formatPrice(startingFee)}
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

      {/* Bottom Sticky Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <View>
          <Text style={styles.bottomBarLabel}>{selectedType?.Name || "Visa Service"}</Text>
          <Text style={styles.bottomBarPrice}>
            {formatPrice(selectedType?.Fees ?? 5500, selectedType?.Currency || "INR")}
          </Text>
        </View>
        <Pressable
          style={[styles.bottomBarBtn, { backgroundColor: primary }, bookingLoading && { opacity: 0.7 }]}
          onPress={handleApply}
          disabled={bookingLoading}
        >
          {bookingLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.bottomBarBtnText}>
              {!isAuthenticated ? `🔒 Sign In to Book with ${branding.name || "Us"}` : "Submit Application"}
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
            <Text style={styles.successModalTitle}>Visa Application Submitted!</Text>
            <Text style={styles.successModalRef}>Reference: {savedBookingRef}</Text>
            <Text style={styles.successModalDesc}>
              Your visa submission has been recorded in the database. Our immigration desk will verify your passport documents.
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
  heroWrapper: { width: "100%", height: 230, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  thumbnailRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
  },
  thumbnailBtn: {
    width: 64,
    height: 48,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  thumbnailImg: {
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
  relatedCardCountry: {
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
  relatedCardMeta: {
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

