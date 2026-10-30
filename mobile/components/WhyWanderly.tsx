import React from "react";
import { View, Text, StyleSheet, useWindowDimensions } from "react-native";
import { useBrandConfig } from "@/contexts/BrandConfigContext";

const BRAND_PERKS = {
  wanderly: [
    { icon: "🛡️", title: "Best Price Guarantee", desc: "Unbeatable rates directly from local operators" },
    { icon: "📞", title: "24/7 Dedicated Support", desc: "Assistance at every step of your journey" },
    { icon: "🍲", title: "Jain & Veg Meals Care", desc: "Special dietary arrangements across tours" },
    { icon: "⚡", title: "Instant Confirmation", desc: "Fast, hassle-free booking vouchers" },
  ],
  travelpro: [
    { icon: "⛩️", title: "Local Insider Guides", desc: "Authentic cultural connections & trusted routes" },
    { icon: "🌴", title: "Curated Itineraries", desc: "Handpicked tropical resorts & boutique stays" },
    { icon: "🧭", title: "Flexible Planning", desc: "Customized schedules that suit your personal pace" },
    { icon: "📱", title: "24/7 Asia Concierge", desc: "English-speaking support throughout your trip" },
  ],
  mytravel: [
    { icon: "🌐", title: "Global Wholesale Feeds", desc: "500,000+ properties with direct net contracting" },
    { icon: "⚡", title: "Real-Time XML / API", desc: "Lightning fast integration with robust uptime" },
    { icon: "💳", title: "Multi-Currency Net Rates", desc: "Flexible settlement in USD, EUR, AED, and more" },
    { icon: "💼", title: "Corporate Desk", desc: "Dedicated account managers for enterprise partners" },
  ],
};

export default function WhyWanderly() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const isWide = width >= 1080;

  const { branding, primaryColor, brandKey } = useBrandConfig();
  const websiteName = branding.name?.trim() || "GujjuTours";

  const perks =
    brandKey === "travelpro"
      ? BRAND_PERKS.travelpro
      : brandKey === "mytravel"
        ? BRAND_PERKS.mytravel
        : BRAND_PERKS.wanderly;

  const resolvedPrimary = primaryColor || branding.primaryColor || "#2882c5";

  return (
    <View style={styles.container}>
      <Text style={[styles.kicker, { color: resolvedPrimary }]}>
        {`WHY ${websiteName.toUpperCase()}`}
      </Text>

      <Text style={styles.title}>Travel Planning With Total Peace of Mind</Text>

      <View style={[styles.grid, isDesktop ? styles.gridDesktop : null]}>
        {perks.map((perk, index) => (
          <View
            key={index}
            style={[
              styles.perkCard,
              isWide
                ? { width: "23.8%" }
                : isDesktop
                  ? { width: "48.5%" }
                  : { width: "100%" },
            ]}
          >
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{perk.icon}</Text>
            </View>
            <View style={styles.textContainer}>
              <Text style={styles.perkTitle}>{perk.title}</Text>
              <Text style={styles.perkDesc}>{perk.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 28,
    backgroundColor: "#FFFFFF",
    maxWidth: 1180,
    width: "94%",
    marginHorizontal: "auto",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 18,
    letterSpacing: -0.3,
  },
  grid: {
    gap: 12,
  },
  gridDesktop: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
  },
  perkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8FAFC",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  icon: {
    fontSize: 22,
  },
  textContainer: {
    flex: 1,
  },
  perkTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 2,
  },
  perkDesc: {
    fontSize: 11,
    color: "#64748B",
    lineHeight: 16,
  },
});
