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
  TextInput,
  ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocalization, CURRENCIES, LANGUAGES, CurrencyCode, LanguageCode } from "@/contexts/LocalizationContext";
import { useToast } from "@/components/ui/Toast";
import BrandLogo from "@/components/BrandLogo";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useWishlist } from "@/contexts/WishlistContext";

const TRIPGO_MODULE_TABS = [
  {
    name: "Attractions",
    code: "TOUR",
    href: "/tours",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/73799076-be0a-47b3-988a-fc7edc4666f8_activities-icon_R.webp",
  },
  {
    name: "Car Rental",
    code: "CARRENTAL",
    href: "/car-rental",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/119e30a8-13ba-48bd-88df-f4182cc3e15f_Car-Rental-Icon_R.webp",
  },
  {
    name: "Airport Transfer",
    code: "TRANSFER",
    href: "/transfers",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/896aa601-51ca-4a9c-89bf-efeaf0b0e9d0_Airport-Transfer-Icon_R.webp",
  },
  {
    name: "Hotels",
    code: "HOTEL",
    href: "/hotels",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/3ea091f3-c8a5-4e50-839f-f6e1a40dc66e_Hotel-Icon_R.webp",
  },
  {
    name: "Holidays",
    code: "PACKAGE",
    href: "/packages",
    icon: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/ServiceType/8877fd3f-1af1-4e53-845a-c1328a56e7eb_Holidays-Icon_R.webp",
  },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const { branding, brandKey, activeModule, setActiveModule } = useBrandConfig();
  const { user, isAuthenticated, logout, loading: authLoading } = useAuth();
  const { wishlistCount } = useWishlist();
  const { currency, currencyConfig, setCurrency, language, setLanguage } = useLocalization();
  const { showToast } = useToast();

  const [isDarkMode, setIsDarkMode] = React.useState(false);
  const [langMenuOpen, setLangMenuOpen] = React.useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = React.useState(false);
  const [helplineOpen, setHelplineOpen] = React.useState(false);
  const [tripGoUserOpen, setTripGoUserOpen] = React.useState(false);
  const [tripGoSearch, setTripGoSearch] = React.useState("");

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
  const isTechnoheaven =
    brandKey === "mytravel" ||
    brandName.toLowerCase().includes("techno");

  const navLinks = isTechnoheaven
    ? [
        { label: "Home", path: "/" },
        { label: "Packages", path: "/packages" },
        { label: "Hotels", path: "/hotels" },
        { label: "About Us", path: "/about" },
      ]
    : [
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

  const isTripGo =
    brandKey === "travelpro" ||
    brandName.toLowerCase().includes("tripgo");

  if (isTechnoheaven && (pathname === "/" || pathname === "/index")) {
    return <View style={{ height: insets.top, backgroundColor: "#bbf8e9" }} />;
  }

  if (isTripGo) {
    const activeCode = (activeModule || "TOUR").toUpperCase();

    return (
      <View style={[styles.tgWrapper, { paddingTop: Math.max(insets.top, 0) }]}>
        {/* ROW 1: Logo & Utility Controls */}
        <View style={styles.tgRow1}>
          {/* Logo on Left */}
          <Pressable onPress={() => navigateSafely("/")} style={styles.tgLogoBtn}>
            <Image
              source={{
                uri: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/iconId/388648ed-fca5-4b63-95c8-9d3386ad8e4c_logo.svg",
              }}
              style={{ width: isDesktop ? 120 : 96, height: isDesktop ? 34 : 26 }}
              contentFit="contain"
            />
          </Pressable>

          {/* Right Utility Group: Helpline | Lang/Currency | Theme | User | Cart */}
          <View style={styles.tgUtilityGroup}>
            {/* 1. Helpline pill button */}
            <View style={{ position: "relative", zIndex: 110 }}>
              <Pressable
                onPress={() => setHelplineOpen(!helplineOpen)}
                style={styles.tgPillBtn}
              >
                <Ionicons name="call-outline" size={12} color="#475569" />
                <Text style={styles.tgPillText}>Helpline</Text>
              </Pressable>

              {helplineOpen && (
                <View style={styles.tgHelplineDropdown}>
                  <Text style={styles.tgDropdownTitle}>CUSTOMER SUPPORT 24/7</Text>
                  <Pressable
                    onPress={() => {
                      setHelplineOpen(false);
                      Linking.openURL("tel:+60312345678");
                    }}
                    style={styles.tgHelplineItem}
                  >
                    <Text style={{ fontSize: 13 }}>📞</Text>
                    <View>
                      <Text style={styles.tgHelplineBold}>+60 3 1234 5678</Text>
                      <Text style={styles.tgHelplineSub}>Call / WhatsApp Support</Text>
                    </View>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setHelplineOpen(false);
                      Linking.openURL("mailto:support@tripgoasia.com");
                    }}
                    style={styles.tgHelplineItem}
                  >
                    <Text style={{ fontSize: 13 }}>✉️</Text>
                    <View>
                      <Text style={styles.tgHelplineBold}>support@tripgoasia.com</Text>
                      <Text style={styles.tgHelplineSub}>Official Email Support</Text>
                    </View>
                  </Pressable>
                </View>
              )}
            </View>

            {/* 2. Language / Currency pill button */}
            <View style={{ position: "relative", zIndex: 110 }}>
              <Pressable
                onPress={() => setCurrencyMenuOpen(!currencyMenuOpen)}
                style={styles.tgPillBtn}
              >
                <Text style={styles.tgPillText}>
                  {LANGUAGES[language]?.label || "English"} / {currency}
                </Text>
                <Ionicons name="chevron-down" size={10} color="#64748B" />
              </Pressable>

              {currencyMenuOpen && (
                <View style={styles.tgLangCurrencyDropdown}>
                  <Text style={styles.tgDropdownTitle}>LANGUAGE</Text>
                  <View style={{ marginBottom: 6 }}>
                    {Object.entries(LANGUAGES).map(([code, item]) => (
                      <Pressable
                        key={`tg-lang-${code}`}
                        onPress={() => {
                          handleSelectLang(code as LanguageCode);
                          setCurrencyMenuOpen(false);
                        }}
                        style={[
                          styles.tgLangOption,
                          language === code && { backgroundColor: "rgba(255, 147, 44, 0.12)" },
                        ]}
                      >
                        <Text style={styles.tgLangOptionText}>
                          {item.flag} {item.label}
                        </Text>
                        {language === code && <Text style={{ color: "#FF932C", fontWeight: "800" }}>✓</Text>}
                      </Pressable>
                    ))}
                  </View>

                  <Text style={[styles.tgDropdownTitle, { borderTopWidth: 1, borderTopColor: "#F1F5F9", paddingTop: 6 }]}>CURRENCY</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
                    {Object.entries(CURRENCIES).map(([code]) => (
                      <Pressable
                        key={`tg-cur-${code}`}
                        onPress={() => {
                          handleSelectCurrency(code as CurrencyCode);
                          setCurrencyMenuOpen(false);
                        }}
                        style={[
                          styles.tgCurrencyChip,
                          currency === code && { backgroundColor: "#FF932C", borderColor: "#FF932C" },
                        ]}
                      >
                        <Text style={[styles.tgCurrencyChipText, currency === code && { color: "#FFFFFF", fontWeight: "800" }]}>
                          {code}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* 3. Theme Toggle */}
            <Pressable
              onPress={toggleDarkMode}
              style={styles.tgCircleBtn}
              accessibilityLabel="Toggle Theme"
            >
              <Text style={{ fontSize: 13 }}>{isDarkMode ? "🌙" : "☀️"}</Text>
            </Pressable>

            {/* 4. User Account Circle Button */}
            <View style={{ position: "relative", zIndex: 110 }}>
              <Pressable
                onPress={() => {
                  if (!isAuthenticated) {
                    navigateSafely("/login");
                  } else {
                    setTripGoUserOpen(!tripGoUserOpen);
                  }
                }}
                style={styles.tgCircleBtn}
                accessibilityLabel="Account"
              >
                <Ionicons name="person-outline" size={14} color="#475569" />
              </Pressable>

              {tripGoUserOpen && isAuthenticated && user && (
                <View style={styles.tgUserDropdown}>
                  <View style={{ paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: "#F1F5F9", marginBottom: 6 }}>
                    <Text style={{ fontSize: 12, fontWeight: "800", color: "#0F172A" }}>{user.name}</Text>
                    <Text style={{ fontSize: 10, color: "#64748B" }}>{user.email}</Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setTripGoUserOpen(false);
                      navigateSafely("/(tabs)/trips");
                    }}
                    style={styles.tgUserMenuItem}
                  >
                    <Text style={{ fontSize: 12 }}>📦 My Bookings</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setTripGoUserOpen(false);
                      navigateSafely("/(tabs)/wishlist");
                    }}
                    style={styles.tgUserMenuItem}
                  >
                    <Text style={{ fontSize: 12 }}>❤️ Wishlist ({wishlistCount})</Text>
                  </Pressable>
                  <Pressable
                    onPress={async () => {
                      setTripGoUserOpen(false);
                      await handleLogout();
                    }}
                    style={styles.tgUserMenuItem}
                  >
                    <Text style={{ fontSize: 12, color: "#E11D48", fontWeight: "700" }}>🚪 Logout</Text>
                  </Pressable>
                </View>
              )}
            </View>

            {/* 5. Subtle Divider */}
            <View style={styles.tgDivider} />

            {/* 6. Shopping Cart */}
            <Pressable
              onPress={() => navigateSafely("/cart")}
              style={styles.tgCartBtn}
              accessibilityLabel="Cart"
            >
              <Ionicons name="bag-handle-outline" size={17} color="#334155" />
            </Pressable>
          </View>
        </View>

        {/* ROW 2: Attached Modules + Search Bar */}
        <View style={styles.tgRow2}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tgModulesScroll}
          >
            {TRIPGO_MODULE_TABS.map((mod) => {
              const isActive = activeCode === mod.code;
              return (
                <Pressable
                  key={`tg-tab-${mod.code}`}
                  onPress={() => {
                    setActiveModule(mod.code);
                    if (pathname !== "/") {
                      navigateSafely("/");
                    }
                  }}
                  style={[
                    styles.tgModuleTab,
                    isActive && styles.tgModuleTabActive,
                  ]}
                >
                  <Image
                    source={{ uri: mod.icon }}
                    style={{ width: 18, height: 18 }}
                    contentFit="contain"
                  />
                  <Text
                    style={[
                      styles.tgModuleTabText,
                      isActive && styles.tgModuleTabTextActive,
                    ]}
                  >
                    {mod.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Search Field on wider screens */}
          {isDesktop && (
            <View style={styles.tgSearchBox}>
              <Ionicons name="search" size={13} color="#94A3B8" />
              <TextInput
                value={tripGoSearch}
                onChangeText={setTripGoSearch}
                placeholder="Search tours..."
                placeholderTextColor="#94A3B8"
                style={styles.tgSearchInput}
                onSubmitEditing={() => {
                  if (tripGoSearch.trim()) {
                    navigateSafely(`/tours?search=${encodeURIComponent(tripGoSearch.trim())}`);
                  }
                }}
              />
            </View>
          )}
        </View>
      </View>
    );
  }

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
  /* TripGoAsia Navbar Styles */
  tgWrapper: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    zIndex: 100,
  },
  tgRow1: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F8FAFC",
  },
  tgLogoBtn: {
    flexShrink: 0,
    justifyContent: "center",
  },
  tgUtilityGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tgPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  tgPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
  },
  tgCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  tgDivider: {
    width: 1,
    height: 18,
    backgroundColor: "#CBD5E1",
    marginHorizontal: 2,
  },
  tgCartBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  tgRow2: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  tgModulesScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  tgModuleTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "transparent",
  },
  tgModuleTabActive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tgModuleTabText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  tgModuleTabTextActive: {
    color: "#FF932C",
  },
  tgSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 180,
    marginLeft: 8,
  },
  tgSearchInput: {
    fontSize: 12,
    color: "#0F172A",
    flex: 1,
    padding: 0,
  },
  tgHelplineDropdown: {
    position: "absolute",
    top: 36,
    right: 0,
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 120,
  },
  tgLangCurrencyDropdown: {
    position: "absolute",
    top: 36,
    right: 0,
    width: 200,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 120,
  },
  tgUserDropdown: {
    position: "absolute",
    top: 36,
    right: 0,
    width: 180,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
    zIndex: 120,
  },
  tgDropdownTitle: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: "#94A3B8",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  tgHelplineItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
  },
  tgHelplineBold: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
  },
  tgHelplineSub: {
    fontSize: 9,
    color: "#64748B",
  },
  tgLangOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tgLangOptionText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
  },
  tgCurrencyChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
  },
  tgCurrencyChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#334155",
  },
  tgUserMenuItem: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
});
