import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import type { PackageDetail } from "@/data/detailedModuleData";
import {
  getDestinations,
  getPackages,
  type DestinationSummary,
} from "@/lib/moduleDataService";
import { useLocalization } from "@/contexts/LocalizationContext";

export default function TechnoheavenMobileSections() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { formatPrice } = useLocalization();
  const isTablet = width >= 600;

  const [packages, setPackages] = useState<PackageDetail[]>([]);
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getPackages("mytravel"), getDestinations("mytravel")])
      .then(([pkgs, dests]) => {
        if (!active) return;
        setPackages(pkgs.slice(0, 4));
        setDestinations(
          dests.filter((d) => d.brand === "mytravel" || d.brand === "techno-b2b" || !d.brand).slice(0, 4)
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* 1. Header: Top Trending Packages (Live from SQL Server) */}
      <View style={styles.sectionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>GLOBAL CURATED EXPEDITIONS</Text>
          <Text style={styles.heading}>Top Trending Travel Packages</Text>
          <Text style={styles.subheading}>
            Hand-picked itineraries with certified guides, premium hotels, and seamless local transfers.
          </Text>
        </View>
        <Pressable
          style={styles.viewAllBtn}
          onPress={() => router.push("/packages" as any)}
        >
          <Text style={styles.viewAllBtnText}>View All →</Text>
        </Pressable>
      </View>

      {/* Packages Grid / List */}
      {loading && packages.length === 0 ? (
        <View style={{ paddingVertical: 24, alignItems: "center" }}>
          <ActivityIndicator size="small" color="#00aacf" />
        </View>
      ) : (
        <View style={[styles.packageList, isTablet && styles.packageGridTablet]}>
          {packages.map((pkg) => {
            const pkgImage =
              pkg.Images?.[0] ||
              "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=800&q=80";
            const daysText = `${pkg.DurationDays} Days / ${pkg.DurationNights} Nights`;
            const locationText = pkg.Destinations?.join(", ") || pkg.Title;
            const tags = (pkg.Inclusions?.length ? pkg.Inclusions : pkg.Destinations || []).slice(0, 3);

            return (
              <View
                key={pkg.Id}
                style={[styles.packageCard, isTablet && { width: "48%" }]}
              >
                <View style={styles.packageImageContainer}>
                  <Image
                    source={{ uri: pkgImage }}
                    style={styles.packageImage}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={styles.packageRatingBadge}>
                    <Text style={styles.packageRatingText}>
                      ★ {pkg.Rating || 4.9} ({pkg.ReviewsCount || 120})
                    </Text>
                  </View>
                  <View style={styles.packageDaysBadge}>
                    <Text style={styles.packageDaysText}>{daysText}</Text>
                  </View>
                </View>

                <View style={styles.packageBody}>
                  <Text style={styles.packageLocation}>📍 {locationText}</Text>
                  <Text style={styles.packageTitle} numberOfLines={2}>
                    {pkg.Title}
                  </Text>

                  <View style={styles.packageTagsRow}>
                    {tags.map((tag, idx) => (
                      <View key={idx} style={styles.packageTagPill}>
                        <Text style={styles.packageTagText} numberOfLines={1}>
                          ✓ {tag}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.packageFooter}>
                    <View>
                      <Text style={styles.priceLabel}>FROM</Text>
                      <Text style={styles.priceValue}>
                        {formatPrice(Number(pkg.Price || 0), pkg.Currency || "USD")}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.bookBtn}
                      onPress={() => router.push(`/packages/${pkg.Id}` as any)}
                    >
                      <Text style={styles.bookBtnText}>Book Trip</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* 2. Popular Continental Destinations (Live from SQL Server) */}
      <View style={styles.destinationsBanner}>
        <Text style={styles.destBadge}>POPULAR CONTINENTAL DESTINATIONS</Text>
        <Text style={styles.destHeading}>Explore Iconic Regions With Technoheaven</Text>
        <Text style={styles.destSub}>
          From the mystical Scottish highlands to the ancient wonders of Cairo and Mediterranean coasts, unlock seamless reservations across 120+ countries.
        </Text>

        <View style={styles.destGrid}>
          {destinations.map((dest) => (
            <Pressable
              key={dest.id}
              style={styles.destGridCard}
              onPress={() => router.push(`/packages?destination=${encodeURIComponent(dest.name)}` as any)}
            >
              <Image
                source={{
                  uri:
                    dest.imageUrl ||
                    "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=600&q=80",
                }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <View style={styles.destGridOverlay} />
              <View style={styles.destGridCopy}>
                <Text style={styles.destGridName}>{dest.name}</Text>
                <Text style={styles.destGridCount}>{dest.duration || dest.country}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* 3. Technoheaven Trust Badges */}
      <View style={styles.trustRow}>
        <View style={styles.trustCard}>
          <Text style={styles.trustIcon}>🌐</Text>
          <Text style={styles.trustTitle}>Global Travel Tech</Text>
          <Text style={styles.trustDesc}>
            Direct integration with top airlines & 500,000+ luxury hotels worldwide.
          </Text>
        </View>

        <View style={styles.trustCard}>
          <Text style={styles.trustIcon}>⚡</Text>
          <Text style={styles.trustTitle}>Instant Vouchers</Text>
          <Text style={styles.trustDesc}>
            Real-time confirmation with PDF vouchers and verified bookings.
          </Text>
        </View>

        <View style={styles.trustCard}>
          <Text style={styles.trustIcon}>🛡️</Text>
          <Text style={styles.trustTitle}>24/7 Support</Text>
          <Text style={styles.trustDesc}>
            Dedicated multi-lingual specialists on standby to assist you.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: "#00aacf",
    textTransform: "uppercase",
  },
  heading: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0f172a",
    marginTop: 2,
  },
  subheading: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
    lineHeight: 18,
  },
  viewAllBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  viewAllBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#00aacf",
  },
  packageList: {
    gap: 16,
  },
  packageGridTablet: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  packageCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  packageImageContainer: {
    width: "100%",
    height: 180,
    backgroundColor: "#f1f5f9",
    position: "relative",
  },
  packageImage: {
    width: "100%",
    height: "100%",
  },
  packageRatingBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  packageRatingText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },
  packageDaysBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  packageDaysText: {
    color: "#1e293b",
    fontSize: 11,
    fontWeight: "700",
  },
  packageBody: {
    padding: 14,
  },
  packageLocation: {
    fontSize: 11,
    fontWeight: "700",
    color: "#00aacf",
    marginBottom: 4,
  },
  packageTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    lineHeight: 20,
  },
  packageTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
    marginBottom: 12,
  },
  packageTagPill: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  packageTagText: {
    fontSize: 10,
    color: "#475569",
    fontWeight: "600",
  },
  packageFooter: {
    borderTopWidth: 1,
    borderColor: "#f1f5f9",
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  priceLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#94a3b8",
    letterSpacing: 0.5,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0f172a",
  },
  bookBtn: {
    backgroundColor: "#00aacf",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },
  destinationsBanner: {
    borderRadius: 20,
    backgroundColor: "#0f172a",
    padding: 18,
    gap: 10,
  },
  destBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(0, 170, 207, 0.2)",
    borderColor: "rgba(0, 170, 207, 0.4)",
    borderWidth: 1,
    color: "#5eead4",
    fontSize: 10,
    fontWeight: "800",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  destHeading: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "900",
  },
  destSub: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 18,
  },
  destGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 6,
  },
  destGridCard: {
    width: "48%",
    height: 110,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
    justifyContent: "flex-end",
    padding: 10,
  },
  destGridOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  destGridCopy: {
    zIndex: 2,
  },
  destGridName: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "800",
  },
  destGridCount: {
    color: "#5eead4",
    fontSize: 10,
    fontWeight: "600",
  },
  trustRow: {
    flexDirection: "row",
    gap: 8,
  },
  trustCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 12,
    alignItems: "center",
  },
  trustIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  trustTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 4,
  },
  trustDesc: {
    fontSize: 9,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 13,
  },
});
