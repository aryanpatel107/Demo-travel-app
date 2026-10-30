import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
  Linking,
  useWindowDimensions,
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import BrandLogo from "@/components/BrandLogo";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useWishlist } from "@/contexts/WishlistContext";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const { branding, brandKey } = useBrandConfig();
  const { user, isAuthenticated, logout, loading: authLoading } = useAuth();
  const { wishlistCount } = useWishlist();

  const primaryColor = branding.primaryColor || "#2882c5";
  const brandName = branding.name || "GujjuTours";
  const phone = branding.phone || "+91 9875095616";
  const email = branding.email || "booking@gujjutours.com";
  const currency = branding.currency || (brandKey === "wanderly" ? "INR" : "USD");
  const isGujju =
    brandKey === "wanderly" ||
    brandName.toLowerCase().includes("gujju");

  const navLinks = [
    { label: "Explore", path: "/" },
    { label: "Destinations", path: "/(tabs)/destinations" },
    { label: "Trips", path: "/(tabs)/trips" },
    { label: "Stories", path: "/about" },
  ];

  const navigateSafely = (path: string) => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      (document.activeElement as HTMLElement)?.blur?.();
    }
    router.push(path as never);
  };

  const handleLogout = async () => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      (document.activeElement as HTMLElement)?.blur?.();
    }
    await logout();
  };

  const handleCall = () => {
    const clean = phone.replace(/[^\d+]/g, "");
    if (clean) Linking.openURL(`tel:${clean}`);
  };

  const handleEmail = () => {
    if (email) Linking.openURL(`mailto:${email}`);
  };

  return (
    <View style={[styles.wrapper, { paddingTop: Math.max(insets.top, 0) }]}>
      {/* 1) Top Utility / Contact Bar (Matches Website Header) */}
      <View style={[styles.topBar, { backgroundColor: primaryColor }]}>
        <View style={styles.topBarContainer}>
          <View style={styles.topBarLeft}>
            {phone ? (
              <Pressable onPress={handleCall} style={styles.contactItem}>
                <Ionicons name="call" size={11} color="#FFFFFF" />
                <Text style={styles.contactText} numberOfLines={1}>
                  {phone}
                </Text>
              </Pressable>
            ) : null}

            {phone && email ? <Text style={styles.topBarDivider}>|</Text> : null}

            {email ? (
              <Pressable onPress={handleEmail} style={styles.contactItem}>
                <Ionicons name="mail" size={11} color="#FFFFFF" />
                <Text style={styles.contactText} numberOfLines={1}>
                  {email}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.topBarRight}>
            <Text style={styles.guaranteeText}>Best Rates Guaranteed</Text>
          </View>
        </View>
      </View>

      {/* 2) Main Navbar Row */}
      <View style={styles.mainNav}>
        <View style={styles.mainNavContainer}>
          {/* Brand Logo */}
          <Pressable
            style={styles.brandRow}
            onPress={() => navigateSafely("/")}
          >
            <BrandLogo
              logoUrl={branding.logoUrl}
              brandName={brandName}
              brandKey={brandKey}
              primaryColor={primaryColor}
              secondaryColor={branding.secondaryColor}
              height={34}
            />
          </Pressable>

          {/* Desktop Navigation Links (Matches Website - Hidden for GujjuTours as requested) */}
          {isDesktop && !isGujju ? (
            <View style={styles.desktopNavLinks}>
              {navLinks.map((link) => {
                const isActive =
                  link.path === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.path);
                return (
                  <Pressable
                    key={link.label}
                    onPress={() => navigateSafely(link.path)}
                    style={styles.navLinkItem}
                  >
                    <Text
                      style={[
                        styles.navLinkText,
                        isActive && [styles.navLinkTextActive, { color: primaryColor }],
                      ]}
                    >
                      {link.label}
                    </Text>
                    {isActive ? (
                      <View
                        style={[styles.activeUnderline, { backgroundColor: primaryColor }]}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* Right Action Tools: Currency + Wishlist + Auth */}
          <View style={styles.actionRow}>
            {/* Currency Pill */}
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyText}>{currency}</Text>
              <Ionicons name="chevron-down" size={10} color="#64748B" />
            </View>

            {/* Wishlist Button with live counter */}
            <Pressable
              onPress={() => navigateSafely("/(tabs)/wishlist")}
              style={({ pressed }) => [
                styles.wishlistNavBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Wishlist"
            >
              <FontAwesome5 name="heart" size={15} color={primaryColor} />
              {wishlistCount > 0 ? (
                <View
                  style={[
                    styles.navBadge,
                    { backgroundColor: primaryColor },
                  ]}
                >
                  <Text style={styles.navBadgeText}>{wishlistCount}</Text>
                </View>
              ) : null}
            </Pressable>

            {/* Auth Status */}
            {authLoading ? (
              <ActivityIndicator size="small" color={primaryColor} />
            ) : isAuthenticated && user ? (
              <View style={styles.userContainer}>
                <Text style={styles.userGreeting} numberOfLines={1}>
                  Hi, {user?.name?.trim() ? user.name.trim().split(" ")[0] : "User"}
                </Text>
                <Pressable
                  onPress={handleLogout}
                  style={({ pressed }) => [
                    styles.logoutBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.logoutBtnText}>Logout</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => navigateSafely("/login")}
                style={({ pressed }) => [
                  styles.loginBtn,
                  { borderColor: primaryColor },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.loginBtnText, { color: primaryColor }]}>Login</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    zIndex: 50,
  },
  topBar: {
    width: "100%",
    paddingVertical: 5,
    paddingHorizontal: 16,
  },
  topBarContainer: {
    width: "100%",
    maxWidth: 1200,
    marginHorizontal: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  contactText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  topBarDivider: {
    color: "#FFFFFF",
    opacity: 0.6,
    fontSize: 11,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  guaranteeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    opacity: 0.9,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  mainNav: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  mainNavContainer: {
    width: "100%",
    maxWidth: 1200,
    marginHorizontal: "auto",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  desktopNavLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
  },
  navLinkItem: {
    position: "relative",
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  navLinkText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  navLinkTextActive: {
    fontWeight: "800",
  },
  activeUnderline: {
    position: "absolute",
    bottom: -2,
    left: 4,
    right: 4,
    height: 2.5,
    borderRadius: 2,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  currencyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  currencyText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#334155",
  },
  wishlistNavBtn: {
    position: "relative",
    padding: 7,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  navBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  navBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  userGreeting: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    maxWidth: 90,
  },
  logoutBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  logoutBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
  },
  loginBtn: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: "#FFFFFF",
  },
  loginBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.7,
  },
});
