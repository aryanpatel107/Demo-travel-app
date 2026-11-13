import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import BrandHero from "@/components/brand/BrandHero";
import BrandDestinations from "@/components/brand/BrandDestinations";
import WhyWanderly from "@/components/WhyWanderly";
import Footer from "@/components/Footer";
import { useResponsive } from "@/hooks/useResponsive";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { isWide } = useResponsive();
  const { branding, brandKey } = useBrandConfig();

  const brandName = branding.name?.trim() || "GujjuTours";
  const rawPhone = branding.phone || "+91 9875095616";
  const cleanPhone = rawPhone.replace(/[^\d]/g, "") || "919875095616";

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello ${brandName}, I would like to inquire about holiday packages and bookings.`
    );
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${text}`);
  };

  const isTechno = brandKey === "mytravel";

  return (
    <View style={[styles.screenWrapper, isTechno && { backgroundColor: "#bbf8e9" }]}>
      <ScrollView
        style={[styles.container, isTechno && { backgroundColor: "#bbf8e9" }]}
        contentContainerStyle={[
          styles.content,
          isTechno &&
            isWide && {
              flexGrow: 1,
              justifyContent: "center",
            },
          { paddingBottom: Math.max(insets.bottom, 16) + 84 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* 1) Immersive Hero with Overlapping Booking & Search Card */}
        <BrandHero />

        {/* 2) Popular Destinations & Holiday Packages (GujjuTours) */}
        {brandKey === "wanderly" && <BrandDestinations />}

        {/* 3) Brand Perks & Trust Section (GujjuTours) */}
        {brandKey === "wanderly" && <WhyWanderly />}

        {/* 4) Footer (GujjuTours & TripGoAsia) */}
        {brandKey !== "mytravel" && <Footer />}
      </ScrollView>

      {/* Floating WhatsApp Action Button (GujjuTours) */}
      {brandKey === "wanderly" && (
        <Pressable
          style={({ pressed }) => [
            styles.whatsappFab,
            pressed && { transform: [{ scale: 0.95 }] },
            { bottom: (insets.bottom > 0 ? insets.bottom : 0) + 72 },
          ]}
          onPress={handleWhatsApp}
          accessibilityLabel="Chat with us on WhatsApp"
        >
          <FontAwesome5 name="whatsapp" size={18} color="#FFFFFF" />
          <Text style={styles.whatsappFabText}>Chat with us</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    paddingBottom: 80,
  },
  whatsappFab: {
    position: "absolute",
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#25D366",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 99,
  },
  whatsappFabText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
