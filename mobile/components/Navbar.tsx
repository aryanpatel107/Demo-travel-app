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
import { useLocalization, CURRENCIES, LANGUAGES, CurrencyCode, LanguageCode } from "@/contexts/LocalizationContext";
import { useToast } from "@/components/ui/Toast";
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
  const { currency, currencyConfig, setCurrency, language, setLanguage } = useLocalization();
  const { showToast } = useToast();

  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const [langMenuOpen, setLangMenuOpen] = React.useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = React.useState(false);

  React.useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const savedTheme = window.localStorage.getItem("theme");
      if (savedTheme === "dark") {
        setIsDarkMode(true);
        document.documentElement.classList.add("dark");
      }
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (next) {
        document.documentElement.classList.add("dark");
        window.localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        window.localStorage.setItem("theme", "light");
      }
    }
  };

  const handleSelectLang = (code: LanguageCode) => {
    setLanguage(code);
    setLangMenuOpen(false);
    showToast(`Language changed to ${LANGUAGES[code].label} ${LANGUAGES[code].flag}`, "success");
  };

  const handleSelectCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    setCurrencyMenuOpen(false);
    showToast(`Currency changed to ${code} (${CURRENCIES[code].symbol.trim()})`, "success");
  };

  const primaryColor = branding.primaryColor || "#2882c5";
  const brandName = branding.name || "GujjuTours";
  const phone = branding.phone || "+91 9875095616";
  const email = branding.email || "booking@gujjutours.com";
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
    showToast("You have been logged out successfully.", "info");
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

            {isDesktop && phone && email ? <Text style={styles.topBarDivider}>|</Text> : null}

            {isDesktop && email ? (
              <Pressable onPress={handleEmail} style={styles.contactItem}>
                <Ionicons name="mail" size={11} color="#FFFFFF" />
                <Text style={styles.contactText} numberOfLines={1}>
                  {email}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.topBarRight}>
            {/* Language Selector */}
            <Pressable
              onPress={() => setLangMenuOpen(!langMenuOpen)}
              style={styles.langBtn}
              accessibilityLabel="Select Language"
            >
              <Text style={styles.langGlobe}>🌐</Text>
              <Text style={styles.langText}>{language}</Text>
              <Ionicons name="chevron-down" size={10} color="#FFFFFF" />
            </Pressable>

            {/* Dark Mode Toggle */}
            <Pressable
              onPress={toggleDarkMode}
              style={styles.themeToggleBtn}
              accessibilityLabel="Toggle Dark Mode"
            >
              <Text style={styles.themeIcon}>{isDarkMode ? "🌙" : "☀️"}</Text>
            </Pressable>
          </View>
        </View>

        {/* Language Dropdown Popover */}
        {langMenuOpen && (
          <View style={styles.langDropdown}>
            {Object.entries(LANGUAGES).map(([code, item]) => (
              <Pressable
                key={code}
                onPress={() => handleSelectLang(code as LanguageCode)}
                style={[
                  styles.langOption,
                  language === code && { backgroundColor: `${primaryColor}15` },
                ]}
              >
                <Text
                  style={[
                    styles.langOptionText,
                    language === code && { color: primaryColor, fontWeight: "800" },
                  ]}
                >
                  {item.label} {item.flag}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* 2) Main Navbar Row */}
      <View style={[styles.mainNav, !isDesktop && { paddingHorizontal: 12, paddingVertical: 8 }]}>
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
              height={isDesktop ? 34 : 26}
              width={isDesktop ? 120 : 96}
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
          <View style={[styles.actionRow, !isDesktop && { gap: 6 }]}>
            {/* Currency Pill with Interactive Dropdown */}
            <View style={{ position: "relative", zIndex: 100 }}>
              <Pressable
                onPress={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                style={[styles.currencyBadge, !isDesktop && { paddingHorizontal: 6, paddingVertical: 4 }]}
                accessibilityLabel="Select Currency"
              >
                <Text style={{ fontSize: 11 }}>💵</Text>
                <Text style={[styles.currencyText, !isDesktop && { fontSize: 11 }]}>{currency}</Text>
                <Ionicons name="chevron-down" size={10} color="#64748B" />
              </Pressable>

              {currencyMenuOpen && (
                <View style={styles.currencyDropdown}>
                  {Object.entries(CURRENCIES).map(([code, item]) => (
                    <Pressable
                      key={code}
                      onPress={() => handleSelectCurrency(code as CurrencyCode)}
                      style={[
                        styles.langOption,
                        currency === code && { backgroundColor: `${primaryColor}15` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.langOptionText,
                          currency === code && { color: primaryColor, fontWeight: "800" },
                        ]}
                      >
                        {item.flag} {item.code} ({item.symbol.trim()})
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            {/* Wishlist Button with live counter (Only visible when user is logged in) */}
            {isAuthenticated ? (
              <Pressable
                onPress={() => navigateSafely("/(tabs)/wishlist")}
                style={({ pressed }) => [
                  styles.wishlistNavBtn,
                  !isDesktop && { padding: 5 },
                  pressed && styles.pressed,
                ]}
                accessibilityLabel="Wishlist"
              >
                <FontAwesome5 name="heart" size={isDesktop ? 15 : 13} color={primaryColor} />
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
            ) : null}

            {/* Auth Status */}
            {authLoading ? (
              <ActivityIndicator size="small" color={primaryColor} />
            ) : isAuthenticated && user ? (
              <View style={[styles.userContainer, !isDesktop && { gap: 4 }]}>
                <Text style={[styles.userGreeting, !isDesktop && { fontSize: 11, maxWidth: 58 }]} numberOfLines={1}>
                  Hi, {user?.name?.trim() ? user.name.trim().split(" ")[0] : "User"}
                </Text>
                <Pressable
                  onPress={handleLogout}
                  style={({ pressed }) => [
                    styles.logoutBtn,
                    !isDesktop && { paddingHorizontal: 6, paddingVertical: 3.5 },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.logoutBtnText, !isDesktop && { fontSize: 10 }]}>Logout</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => navigateSafely("/login")}
                style={({ pressed }) => [
                  styles.loginBtn,
                  { borderColor: primaryColor },
                  !isDesktop && { paddingHorizontal: 12, paddingVertical: 4.5 },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.loginBtnText, { color: primaryColor }, !isDesktop && { fontSize: 11 }]}>Login</Text>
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
    gap: 8,
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 1,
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
    marginHorizontal: 2,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },
  langBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  langGlobe: {
    fontSize: 12,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  themeToggleBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  themeIcon: {
    fontSize: 12,
  },
  langDropdown: {
    position: "absolute",
    top: 30,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minWidth: 130,
  },
  currencyDropdown: {
    position: "absolute",
    top: 36,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 9999,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minWidth: 140,
  },
  langOption: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  langOptionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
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
