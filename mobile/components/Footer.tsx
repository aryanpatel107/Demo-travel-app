import React from "react";
import { View, Text, StyleSheet, Pressable, Linking, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppConfig } from "@/contexts/BrandConfigContext";
import BrandLogo from "@/components/BrandLogo";
import { theme } from "@/constants/theme";

export default function Footer() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const {
    config,
    branding,
    geo,
    contacts,
    socials,
    defaultCurrency,
    brandKey,
    primaryColor,
  } = useAppConfig();

  const brandName = branding.name?.trim() || "Travel";
  const normalizedBrand = brandName.toLowerCase();
  const isWanderly =
    brandKey === "wanderly" ||
    normalizedBrand.includes("wanderly") ||
    normalizedBrand.includes("gujju");

  const isTripGo =
    brandKey === "travelpro" ||
    normalizedBrand.includes("tripgo");

  const isTechnoheaven =
    brandKey === "mytravel" ||
    normalizedBrand.includes("techno");

  const brandFullName = branding.fullName && branding.fullName !== branding.name
    ? branding.fullName
    : "";
  const copyright = branding.footerCopyright || branding.copyright || `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`;

  const currencyCode = typeof defaultCurrency === "string"
    ? defaultCurrency
    : defaultCurrency?.code ?? defaultCurrency?.currencyCode ?? "USD";

  const currencySymbol = typeof defaultCurrency === "object" && defaultCurrency !== null
    ? defaultCurrency.symbol
    : "$";

  // GUJJUTOURS DEDICATED LIGHT MOBILE FOOTER (gujjutours.com/en authentic layout)
  if (isWanderly) {
    const resources = [
      { label: "Currency Exchange", url: "https://www.gujjutours.com/en/currency-exchange" },
      { label: "Web Check-in", url: "https://www.gujjutours.com/en/web-check-in" },
      { label: "Travel Explorer", url: "https://www.gujjutours.com/en/travel-explorer" },
      { label: "Blogs", url: "https://www.gujjutours.com/en/blogs" },
      { label: "Rewards", url: "https://rewards.gujjutours.com" },
      { label: "Affiliate", url: "https://affiliate.gujjutours.com" },
      { label: "Travel Insurance", url: "https://www.gujjutours.com/en/travel-insurance" },
    ];

    const quickLinks = [
      { label: "About Us", href: "/about" },
      { label: "Terms and Conditions", url: "https://www.gujjutours.com/en/termsandconditions" },
      { label: "Privacy Policy", url: "https://www.gujjutours.com/en/privacy-policy" },
      { label: "Cookie Policy", url: "https://www.gujjutours.com/en/cookiepolicy" },
      { label: "Contact Us", href: "/contact" },
      { label: "FAQ", url: "https://www.gujjutours.com/en/faq" },
    ];

    const highlights = [
      {
        emoji: "🛡️",
        title: "NO BOOKING FEES",
        desc: "We charge 0% booking fee or hidden charges when you make a reservation with us.",
      },
      {
        emoji: "🏷️",
        title: "BEST PRICE GUARANTEE",
        desc: "Found a better price elsewhere for the same trip? Send us the quote and we'll match it!",
      },
      {
        emoji: "⭐",
        title: "1000+ HAPPY CUSTOMERS",
        desc: "Thousands of verified reviews and rating from happy customers who used our travel services.",
      },
    ];

    const gujjuSocials = [
      { platform: "Facebook", url: "https://www.facebook.com/gujjutours/" },
      { platform: "YouTube", url: "https://www.youtube.com/channel/UCtDQgcB-9xl2DtoZJ1iZTVw" },
      { platform: "Instagram", url: "https://www.instagram.com/gujjutours/" },
      { platform: "X", url: "https://x.com/GujjuTours" },
    ];

    return (
      <View style={[styles.gujjuFooter, { paddingBottom: Math.max(insets.bottom, 16) + 32 }]}>
        <View style={styles.gujjuContent}>
          {/* Section 1 & 2: Resources & Quick Links (Side-by-side on Tablet/Desktop) */}
          <View style={[isWide ? { flexDirection: "row", justifyContent: "space-between", gap: 32 } : { gap: 22 }]}>
            <View style={[styles.gujjuSection, isWide && { flex: 1 }]}>
              <Text style={styles.gujjuSectionTitle}>RESOURCES</Text>
              <View style={styles.gujjuLinksGrid}>
                {resources.map((item, idx) => (
                  <Pressable
                    key={`res-${idx}`}
                    style={styles.gujjuLinkItem}
                    onPress={() => Linking.openURL(item.url)}
                  >
                    <Text style={styles.gujjuLinkText}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={[styles.gujjuSection, isWide && { flex: 1 }]}>
              <Text style={styles.gujjuSectionTitle}>QUICK LINKS</Text>
              <View style={styles.gujjuLinksGrid}>
                {quickLinks.map((item, idx) => (
                  <Pressable
                    key={`ql-${idx}`}
                    style={styles.gujjuLinkItem}
                    onPress={() => {
                      if (item.href) {
                        router.push(item.href as any);
                      } else if (item.url) {
                        Linking.openURL(item.url);
                      }
                    }}
                  >
                    <Text style={styles.gujjuLinkText}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Section 3: Trust Highlights */}
          <View style={styles.gujjuSection}>
            <View style={[styles.gujjuHighlightsList, isWide && { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }]}>
              {highlights.map((h, idx) => (
                <View key={`hl-${idx}`} style={[styles.gujjuHighlightCard, isWide && { width: "31.8%" }]}>
                  <Text style={styles.gujjuHighlightEmoji}>{h.emoji}</Text>
                  <View style={styles.gujjuHighlightBody}>
                    <Text style={styles.gujjuHighlightTitle}>{h.title}</Text>
                    <Text style={styles.gujjuHighlightDesc}>{h.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Section 4: Connect with Us */}
          <View style={styles.gujjuSection}>
            <Text style={styles.gujjuSectionTitle}>CONNECT WITH US</Text>
            <View style={styles.gujjuSocialRow}>
              {gujjuSocials.map((s, idx) => (
                <Pressable
                  key={`soc-${idx}`}
                  style={styles.gujjuSocialBadge}
                  onPress={() => Linking.openURL(s.url)}
                >
                  <Text style={styles.gujjuSocialBadgeText}>{s.platform}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* WhatsApp Floating / Direct Contact Pill */}
          <Pressable
            style={styles.gujjuWhatsAppPill}
            onPress={() => Linking.openURL("https://wa.me/+919327682026")}
          >
            <Text style={styles.gujjuWhatsAppText}>💬 Chat with us on WhatsApp</Text>
          </Pressable>

          {/* Sub-footer Bar */}
          <View style={styles.gujjuBottomBar}>
            <Text style={styles.gujjuCopyrightText}>
              © 2026 gujjutours. All Rights Reserved
            </Text>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  "https://www.technoheaven.com/travel-agency-software.aspx"
                )
              }
            >
              <Text style={styles.gujjuDevText}>
                Design and Developed by{" "}
                <Text style={styles.gujjuDevLink}>Technoheaven Consultancy</Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // TRIPGOASIA DEDICATED MODERN MOBILE FOOTER (matches tripgoasia.com live footer)
  if (isTripGo) {
    const officialLogo =
      "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/darkThemeLogoId/70eb388a-e44c-4302-af0d-4c0e03f7fee1_White-Logo.svg";

    const phone = contacts?.phones?.[0]?.value || "+6017 496 9786";
    const email = contacts?.emails?.[0]?.value || "support@tripgoasia.com";
    const address =
      "T23 Kuala Melaka Inn, Lot 1922 Jalan Kuala Muda, Padang Matsirat 07100 Langkawi, Kedah, Malaysia";

    const tripGoModules = [
      { label: "Attractions", href: "/tours" },
      { label: "Car Rental", href: "/car-rental" },
      { label: "Airport Transfer", href: "/transfers" },
      { label: "Hotels", href: "/hotels" },
      { label: "Holidays", href: "/packages" },
    ];

    const quickLinks = [
      { label: "About TripGoAsia", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "My Bookings", href: "/(tabs)/trips" },
      { label: "Privacy Policy", url: "https://www.tripgoasia.com/privacy" },
      { label: "Terms of Service", url: "https://www.tripgoasia.com/terms" },
    ];

    const tripGoSocials = [
      { name: "Facebook", url: "https://www.facebook.com/tripgoasia/" },
      { name: "Instagram", url: "https://www.instagram.com/tripgoasia" },
      { name: "TikTok", url: "https://www.tiktok.com/@tripgo.asia" },
      { name: "X", url: "https://x.com/tripgoasia" },
    ];

    return (
      <View style={[styles.tripgoFooter, { paddingBottom: Math.max(insets.bottom, 16) + 32 }]}>
        <View style={styles.tripgoContent}>
          {/* Logo & Intro */}
          <View style={styles.tripgoBrandCol}>
            <Image
              source={{ uri: officialLogo }}
              style={styles.tripgoLogo}
              contentFit="contain"
            />
            <Text style={styles.tripgoTagline}>
              Your premier licensed travel agency in Malaysia. Book self-drive car rentals, reliable airport transfers, verified hotels, exciting attractions, and custom holiday packages.
            </Text>
            <View style={styles.tripgoContactList}>
              <View style={styles.tripgoContactItem}>
                <Text style={styles.tripgoContactEmoji}>📍</Text>
                <Text style={styles.tripgoContactText}>{address}</Text>
              </View>
              <Pressable
                style={styles.tripgoContactItem}
                onPress={() => Linking.openURL(`tel:${phone.replace(/[^\d+]/g, "")}`)}
              >
                <Text style={styles.tripgoContactEmoji}>📞</Text>
                <Text style={styles.tripgoContactLink}>{phone}</Text>
              </Pressable>
              <Pressable
                style={styles.tripgoContactItem}
                onPress={() => Linking.openURL(`mailto:${email}`)}
              >
                <Text style={styles.tripgoContactEmoji}>✉️</Text>
                <Text style={styles.tripgoContactLink}>{email}</Text>
              </Pressable>
            </View>
          </View>

          {/* 5 Services */}
          <View style={styles.tripgoCol}>
            <Text style={styles.tripgoColTitle}>OUR SERVICES</Text>
            {tripGoModules.map((m, idx) => (
              <Pressable
                key={idx}
                style={styles.tripgoLinkRow}
                onPress={() => router.push(m.href as any)}
              >
                <Text style={styles.tripgoBullet}>›</Text>
                <Text style={styles.tripgoLinkText}>{m.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Company & Help */}
          <View style={styles.tripgoCol}>
            <Text style={styles.tripgoColTitle}>COMPANY & HELP</Text>
            {quickLinks.map((ql, idx) => (
              <Pressable
                key={idx}
                style={styles.tripgoLinkRow}
                onPress={() => {
                  if (ql.href) router.push(ql.href as any);
                  else if (ql.url) Linking.openURL(ql.url);
                }}
              >
                <Text style={styles.tripgoBulletGray}>›</Text>
                <Text style={styles.tripgoLinkText}>{ql.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Socials & Copyright */}
          <View style={styles.tripgoCol}>
            <Text style={styles.tripgoColTitle}>FOLLOW US</Text>
            <View style={styles.tripgoSocialRow}>
              {tripGoSocials.map((s, idx) => (
                <Pressable
                  key={idx}
                  style={styles.tripgoSocialBadge}
                  onPress={() => Linking.openURL(s.url)}
                >
                  <Text style={styles.tripgoSocialText}>{s.name}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Bottom Bar */}
          <View style={styles.tripgoBottomBar}>
            <Text style={styles.tripgoCopyright}>
              © 2026 Tripgoasia. All Rights Reserved
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // TECHNOHEAVEN DEDICATED MOBILE FOOTER
  if (isTechnoheaven) {
    const thPhone = contacts.phones[0]?.value || "+971 4 123 4567";
    const thEmail = contacts.emails[0]?.value || "contact@technoheaven.com";
    const thLocation = geo.displayLocation || "Dubai, United Arab Emirates";

    const thModules = [
      { label: "Hotels", href: "/hotels" },
      { label: "Flights", href: "/flights" },
      { label: "Holiday Packages", href: "/packages" },
      { label: "Tours & Activities", href: "/tours" },
      { label: "Airport Transfers", href: "/transfers" },
      { label: "Express Visas", href: "/visas" },
    ];

    const thQuickLinks = [
      { label: "About Technoheaven", href: "/about" },
      { label: "Contact Support", href: "/contact" },
      { label: "My Bookings", href: "/(tabs)/trips" },
      { label: "Wishlist", href: "/(tabs)/wishlist" },
    ];

    return (
      <View
        style={[
          styles.tripgoFooter,
          { backgroundColor: "#0f172a", paddingBottom: Math.max(insets.bottom, 16) + 32 },
        ]}
      >
        <View style={styles.tripgoContent}>
          <View style={styles.tripgoBrandCol}>
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 10,
                paddingHorizontal: 10,
                paddingVertical: 6,
                alignSelf: "flex-start",
              }}
            >
              <BrandLogo
                logoUrl={branding.logoUrl}
                brandName="Technoheaven"
                brandKey="mytravel"
                width={136}
                height={30}
                showTextFallback={false}
              />
            </View>
            <Text style={styles.tripgoTagline}>
              Leading Global Travel Technology Solution connecting agencies and travelers with verified hotels, flights, curated packages, private transfers, and digital visa assistance.
            </Text>
            <View style={styles.tripgoContactList}>
              <View style={styles.tripgoContactItem}>
                <Text style={styles.tripgoContactEmoji}>📍</Text>
                <Text style={styles.tripgoContactText}>{thLocation}</Text>
              </View>
              <Pressable
                style={styles.tripgoContactItem}
                onPress={() => Linking.openURL(`tel:${thPhone.replace(/[^\d+]/g, "")}`)}
              >
                <Text style={styles.tripgoContactEmoji}>📞</Text>
                <Text style={[styles.tripgoContactLink, { color: "#00aacf" }]}>{thPhone}</Text>
              </Pressable>
              <Pressable
                style={styles.tripgoContactItem}
                onPress={() => Linking.openURL(`mailto:${thEmail}`)}
              >
                <Text style={styles.tripgoContactEmoji}>✉️</Text>
                <Text style={[styles.tripgoContactLink, { color: "#00aacf" }]}>{thEmail}</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.tripgoCol}>
            <Text style={styles.tripgoColTitle}>TRAVEL SOLUTIONS</Text>
            {thModules.map((m) => (
              <Pressable
                key={m.href}
                style={styles.tripgoLinkRow}
                onPress={() => router.push(m.href as never)}
              >
                <Text style={[styles.tripgoBullet, { color: "#00aacf" }]}>›</Text>
                <Text style={styles.tripgoLinkText}>{m.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.tripgoCol}>
            <Text style={styles.tripgoColTitle}>COMPANY & SUPPORT</Text>
            {thQuickLinks.map((ql) => (
              <Pressable
                key={ql.href}
                style={styles.tripgoLinkRow}
                onPress={() => router.push(ql.href as never)}
              >
                <Text style={styles.tripgoBulletGray}>›</Text>
                <Text style={styles.tripgoLinkText}>{ql.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.tripgoBottomBar}>
            <Text style={styles.tripgoCopyright}>
              © {new Date().getFullYear()} Technoheaven. All rights reserved.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // DEFAULT FOOTER
  const navLinks = config.navigation ?? [
    { label: "Home", href: "/" },
    { label: "My Bookings", href: "/(tabs)/trips" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <View
      style={[
        styles.footer,
        { paddingBottom: Math.max(insets.bottom, 16) + 24 },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.brandSection}>
          <Text style={styles.brandTitle}>{brandName}</Text>
          {Boolean(brandFullName) && (
            <Text style={styles.brandSubtitle}>{brandFullName}</Text>
          )}

          {/* Contacts */}
          {(contacts.emails.length > 0 || contacts.phones.length > 0) && (
            <View style={styles.contactRow}>
              {contacts.emails.map((email, idx) => (
                <Pressable
                  key={`email-${idx}`}
                  onPress={() => Linking.openURL(`mailto:${email.value}`)}
                >
                  <Text style={styles.contactText}>✉ {email.value}</Text>
                </Pressable>
              ))}
              {contacts.phones.map((phone, idx) => (
                <Pressable
                  key={`phone-${idx}`}
                  onPress={() => Linking.openURL(`tel:${phone.value}`)}
                >
                  <Text style={styles.contactText}>📞 {phone.value}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Socials */}
          {socials.length > 0 && (
            <View style={styles.socialRow}>
              {socials.map((social, idx) => (
                <Pressable
                  key={`social-${idx}`}
                  style={styles.socialBadge}
                  onPress={() => {
                    const url = social.url.startsWith("http")
                      ? social.url
                      : `https://${social.url}`;
                    Linking.openURL(url);
                  }}
                >
                  <Text style={styles.socialText}>{social.platform}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Links */}
        <View style={styles.linksSection}>
          <Text style={styles.sectionHeader}>QUICK LINKS</Text>
          <View style={styles.linksGrid}>
            {navLinks.map((link, idx) => (
              <Pressable
                key={`footer-link-${idx}`}
                style={styles.linkItem}
                onPress={() => router.push(link.href as any)}
              >
                <Text style={styles.linkText}>{link.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Region & Currency */}
        <View style={styles.metaRow}>
          {Boolean(geo.countryName) && (
            <Text style={styles.metaText}>
              Region: {geo.displayLocation ?? geo.countryName}
            </Text>
          )}
          {Boolean(currencyCode) && (
            <Text style={styles.metaText}>
              • Currency: {currencyCode} ({currencySymbol})
            </Text>
          )}
        </View>

        {/* Tagline & Copyright */}
        <View style={styles.copyrightSection}>
          <Text style={styles.tagline}>FLY · EXPLORE · RETURN</Text>
          <Text style={styles.copyrightText}>{copyright}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // GUJJUTOURS SPECIFIC LIGHT MOBILE STYLES
  gujjuFooter: {
    backgroundColor: "#f9f9f9",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginTop: 32,
  },
  gujjuContent: {
    maxWidth: 1180,
    width: "100%",
    alignSelf: "center",
    gap: 22,
  },
  gujjuSection: {
    gap: 10,
  },
  gujjuSectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a1a1a",
    letterSpacing: 0.5,
  },
  gujjuLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gujjuLinkItem: {
    paddingVertical: 4,
    paddingRight: 10,
  },
  gujjuLinkText: {
    fontSize: 13,
    color: "#4b5563",
    fontWeight: "400",
  },
  gujjuHighlightsList: {
    gap: 12,
  },
  gujjuHighlightCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 12,
    gap: 12,
  },
  gujjuHighlightEmoji: {
    fontSize: 22,
    marginTop: 2,
  },
  gujjuHighlightBody: {
    flex: 1,
    gap: 3,
  },
  gujjuHighlightTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1a1a1a",
    letterSpacing: 0.3,
  },
  gujjuHighlightDesc: {
    fontSize: 11,
    color: "#6b7280",
    lineHeight: 16,
  },
  gujjuSocialRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  gujjuSocialBadge: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  gujjuSocialBadgeText: {
    color: "#1a1a1a",
    fontSize: 12,
    fontWeight: "600",
  },
  gujjuWhatsAppPill: {
    backgroundColor: "#25D366",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  gujjuWhatsAppText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  gujjuBottomBar: {
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 16,
    alignItems: "center",
    gap: 6,
  },
  gujjuCopyrightText: {
    fontSize: 12,
    color: "#6b7280",
    textAlign: "center",
  },
  gujjuDevText: {
    fontSize: 11,
    color: "#6b7280",
    textAlign: "center",
  },
  gujjuDevLink: {
    color: "#2882c5",
    fontWeight: "600",
  },

  // DEFAULT DARK STYLES (TRIPGOASIA / MYTRAVEL)
  footer: {
    backgroundColor: theme.colors.ink,
    borderTopWidth: 1,
    borderTopColor: "rgba(235, 200, 120, 0.2)",
    paddingVertical: 32,
    paddingHorizontal: 20,
    marginTop: 40,
  },
  content: {
    maxWidth: 1180,
    width: "100%",
    marginHorizontal: "auto",
    gap: 20,
  },
  brandSection: {
    gap: 6,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.colors.sand,
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    color: "rgba(247, 243, 235, 0.7)",
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 6,
  },
  contactText: {
    fontSize: 12,
    color: "rgba(247, 243, 235, 0.8)",
    textDecorationLine: "underline",
  },
  socialRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  socialBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  socialText: {
    color: theme.colors.sand,
    fontSize: 11,
    fontWeight: "600",
  },
  linksSection: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
    paddingTop: 16,
    gap: 10,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: theme.colors.gold,
  },
  linksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  linkItem: {
    paddingVertical: 4,
  },
  linkText: {
    color: theme.colors.sand,
    fontSize: 13,
    fontWeight: "500",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
    paddingTop: 12,
  },
  metaText: {
    color: "rgba(247, 243, 235, 0.6)",
    fontSize: 11,
    fontFamily: "monospace",
  },
  copyrightSection: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
    paddingTop: 12,
    alignItems: "center",
    gap: 6,
  },
  tagline: {
    fontSize: 11,
    letterSpacing: 4,
    color: theme.colors.gold,
    fontWeight: "700",
  },
  copyrightText: {
    fontSize: 11,
    color: "rgba(247, 243, 235, 0.5)",
    textAlign: "center",
  },
  tripgoFooter: {
    backgroundColor: "#171717",
    borderTopWidth: 1,
    borderTopColor: "#262626",
    paddingTop: 32,
    paddingHorizontal: 16,
  },
  tripgoContent: {
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
    gap: 24,
  },
  tripgoBrandCol: {
    gap: 12,
  },
  tripgoLogo: {
    width: 160,
    height: 42,
  },
  tripgoTagline: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  tripgoContactList: {
    gap: 8,
    marginTop: 8,
  },
  tripgoContactItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  tripgoContactEmoji: {
    fontSize: 13,
    color: "#FF932C",
    marginTop: 1,
  },
  tripgoContactText: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
  tripgoContactLink: {
    color: "#FF932C",
    fontSize: 13,
    fontWeight: "600",
  },
  tripgoCol: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#262626",
    paddingTop: 16,
  },
  tripgoColTitle: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 4,
  },
  tripgoLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  tripgoBullet: {
    color: "#FF932C",
    fontSize: 16,
    fontWeight: "900",
  },
  tripgoBulletGray: {
    color: "#64748B",
    fontSize: 16,
    fontWeight: "900",
  },
  tripgoLinkText: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "500",
  },
  tripgoSocialRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  tripgoSocialBadge: {
    backgroundColor: "#262626",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#404040",
  },
  tripgoSocialText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  tripgoBottomBar: {
    borderTopWidth: 1,
    borderTopColor: "#262626",
    paddingTop: 16,
    alignItems: "center",
  },
  tripgoCopyright: {
    color: "#64748B",
    fontSize: 11,
    textAlign: "center",
  },
});
