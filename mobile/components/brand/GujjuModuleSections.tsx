import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { DemoModuleItem } from "@/data/moduleDemoData";
import { TripItem } from "@/lib/apiClient";

interface GujjuModuleSectionsProps {
  activeTab: string;
  resolvedPrimary: string;
  demoItems: DemoModuleItem[];
  userTrips: TripItem[];
  isAuthenticated: boolean;
  onSelectCityFilter: (city: string) => void;
  onBookNow: (item: DemoModuleItem) => void;
}

export default function GujjuModuleSections({
  activeTab,
  resolvedPrimary,
  demoItems,
  userTrips,
  isAuthenticated,
  onSelectCityFilter,
  onBookNow,
}: GujjuModuleSectionsProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  // Filter states
  const [selectedTourCountry, setSelectedTourCountry] = useState("All");

  // ==========================================
  // 1) HOTELS MODULE CONTENT (Screenshot 2: 5 Exact Dubai Hotels)
  // ==========================================
  if (activeTab === "HOTEL") {
    const dubaiStays = [
      {
        id: "hotel-al-khoory-dubai",
        title: "Al Khoory Executive Hotel",
        subtitle: "Al Wasl, Dubai",
        price: "₹6,800",
        rating: 4.8,
        stars: "4★",
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "hotel-intercon-marina",
        title: "InterContinental Marina",
        subtitle: "Dubai Marina, Dubai",
        price: "₹18,500",
        rating: 4.9,
        stars: "5★",
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "hotel-nh-palm",
        title: "NH Collection The Palm",
        subtitle: "Palm Jumeirah, Dubai",
        price: "₹22,000",
        rating: 4.9,
        stars: "5★",
        image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "hotel-millennium-mirdif",
        title: "Millennium Place Mirdif",
        subtitle: "Mirdif Hills, Dubai",
        price: "₹7,400",
        rating: 4.8,
        stars: "4★",
        image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "hotel-millennium-marina",
        title: "Millennium Place Marina",
        subtitle: "Dubai Marina, Dubai",
        price: "₹9,800",
        rating: 4.8,
        stars: "4★",
        image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=600&q=80",
      },
    ];

    const topCities = [
      { name: "Dubai", count: "4,584+ Hotels", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80" },
      { name: "Abu Dhabi", count: "386+ Hotels", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80" },
      { name: "Bangkok", count: "2,853+ Hotels", image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80" },
      { name: "Pattaya", count: "1,126+ Hotels", image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=600&q=80" },
      { name: "Phuket", count: "1,518+ Hotels", image: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=600&q=80" },
    ];

    const videoStories = [
      { title: "Singapore & Malaysia Couple Trip", subtitle: "Experience the magic of twin destinations", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80" },
      { title: "Dubai Group Tour Testimonial", subtitle: "Client review of 5D4N luxury package", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80" },
      { title: "Dubai Tour Package from India", subtitle: "Dubai Family Trip Client Review", image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=600&q=80" },
      { title: "Dubai Tour Package Customer Review", subtitle: "Desert safari and Burj Khalifa memories", image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80" },
    ];

    return (
      <View style={styles.sectionContainer}>
        {/* Recent Search Card */}
        <Pressable
          onPress={() => onSelectCityFilter("Dubai")}
          style={styles.recentSearchCard}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
            <View style={styles.pinIconBox}>
              <Ionicons name="location" size={16} color="#0284C7" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.boldCityName}>Dubai, United Arab Emirates</Text>
              <Text style={styles.searchDateText}>28 Oct – 02 Nov 2026 • 2 Guests, 1 Room</Text>
            </View>
          </View>
          <View style={[styles.miniActionBtn, { backgroundColor: resolvedPrimary }]}>
            <Text style={styles.miniActionText}>Search →</Text>
          </View>
        </Pressable>

        {/* Big Promo Brand Banner */}
        <View style={styles.promoBrandBanner}>
          <Text style={styles.promoBadge}>FLEXIBLE BOOKING</Text>
          <Text style={styles.promoTitle}>
            BOOK NOW, <Text style={{ color: "#FBBF24" }}>PAY LATER</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Plan your holiday today with flexible payment options and 100% pure veg & Jain meal care.
          </Text>
          <Pressable
            onPress={() => onSelectCityFilter("Dubai")}
            style={[styles.bannerCtaBtn, { backgroundColor: "#FBBF24", marginTop: 10 }]}
          >
            <Text style={[styles.bannerCtaText, { color: "#0F172A" }]}>BOOK NOW →</Text>
          </Pressable>
        </View>

        {/* Perfect Stays in Dubai City (5 Exact Hotels) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Perfect Stays in Dubai City</Text>
          <Pressable onPress={() => onSelectCityFilter("Dubai")}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View all →</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {dubaiStays.map((stay) => (
            <Pressable
              key={stay.id}
              onPress={() => router.push({ pathname: "/hotels/[id]" as any, params: { id: stay.id } })}
              style={styles.hotelCard}
            >
              <Image source={{ uri: stay.image }} style={styles.hotelCardImage} contentFit="cover" />
              <View style={styles.hotelCardBody}>
                <Text style={styles.hotelCardTitle} numberOfLines={1}>{stay.title}</Text>
                <Text style={styles.hotelCardSubtitle} numberOfLines={1}>{stay.subtitle}</Text>
                <View style={styles.hotelCardFooter}>
                  <Text style={styles.hotelCardPrice}>{stay.price}</Text>
                  <Text style={styles.hotelCardRating}>★ {stay.rating}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Dual Promotional Cards */}
        <View style={isDesktop ? styles.dualRowDesktop : styles.dualColMobile}>
          <Pressable
            onPress={() => onSelectCityFilter("Dubai")}
            style={[styles.dualCard, { flex: 1 }]}
          >
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80" }}
              style={styles.dualCardImage}
              contentFit="cover"
            />
            <View style={styles.dualCardOverlay}>
              <Text style={styles.dualCardKicker}>EXCLUSIVE DEALS</Text>
              <Text style={styles.dualCardTitle}>INTERNATIONAL HOLIDAYS</Text>
              <Text style={styles.dualCardSubtitle}>Dubai, Singapore, Bali & Maldives</Text>
              <Text style={styles.dualCardAction}>BOOK NOW →</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => onSelectCityFilter("Kashmir")}
            style={[styles.dualCard, { flex: 1 }]}
          >
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80" }}
              style={styles.dualCardImage}
              contentFit="cover"
            />
            <View style={styles.dualCardOverlay}>
              <Text style={[styles.dualCardKicker, { color: "#34D399" }]}>INCREDIBLE INDIA</Text>
              <Text style={styles.dualCardTitle}>DOMESTIC HOLIDAYS</Text>
              <Text style={styles.dualCardSubtitle}>Kashmir, Kerala, Goa & Himachal</Text>
              <Text style={[styles.dualCardAction, { color: "#34D399" }]}>BOOK NOW →</Text>
            </View>
          </Pressable>
        </View>

        {/* Find Top Stays in Cities */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Find Top Stays in Cities</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {topCities.map((city) => (
            <Pressable
              key={city.name}
              onPress={() => onSelectCityFilter(city.name)}
              style={styles.cityCardSmall}
            >
              <Image source={{ uri: city.image }} style={styles.cityCardSmallImage} contentFit="cover" />
              <View style={styles.cityCardSmallOverlay}>
                <Text style={styles.cityCardSmallTitle}>{city.name}</Text>
                <Text style={styles.cityCardSmallCount}>{city.count}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Watch Top Travel Experiences */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Watch Top Travel Experiences</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {videoStories.map((v, idx) => (
            <Pressable
              key={idx}
              onPress={() => onBookNow({
                id: `story-${idx}`,
                title: v.title,
                price: "Free Review",
                unit: "Video Reel",
                moduleCode: "HOTEL",
                brandKey: "wanderly",
                subtitle: v.subtitle,
                location: "GujjuTours Experience",
                image: v.image,
                rating: 5,
                features: ["Client Testimonial", "Verified Booking"],
              } as any)}
              style={{
                width: 140,
                height: 190,
                borderRadius: 14,
                overflow: "hidden",
                backgroundColor: "#0F172A",
                marginRight: 10,
                position: "relative",
              }}
            >
              <Image source={{ uri: v.image }} style={styles.cityCardSmallImage} contentFit="cover" />
              <View style={[styles.cityCardSmallOverlay, { justifyContent: "space-between", padding: 10 }]}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: "rgba(255,255,255,0.3)", justifyContent: "center", alignItems: "center", alignSelf: "flex-end" }}>
                  <Text style={{ color: "#FFF", fontSize: 10 }}>▶</Text>
                </View>
                <View>
                  <Text style={[styles.cityCardSmallTitle, { fontSize: 11 }]} numberOfLines={2}>{v.title}</Text>
                  <Text style={[styles.cityCardSmallCount, { fontSize: 9 }]} numberOfLines={1}>{v.subtitle}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 2) TOUR MODULE CONTENT (Clean, zero duplicate items)
  // ==========================================
  if (activeTab === "TOUR") {
    const countries = ["All", "UAE", "Indonesia", "Singapore", "India", "Greece", "Japan", "Thailand"];

    const bestCities = [
      { title: "Things to do in Dubai", city: "Dubai", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80" },
      { title: "Things to do in Bali", city: "Bali", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80" },
      { title: "Things to do in Singapore", city: "Singapore", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80" },
      { title: "Things to do in Kashmir", city: "Kashmir", image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80" },
    ];

    const dubaiSpotlights = [
      { id: "act-dubai-desert-safari", title: "Dubai Red Dune Safari", price: "₹2,999", tag: "Safari", image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80" },
      { id: "act-burj-khalifa-top", title: "Burj Khalifa 124th Level", price: "₹4,890", tag: "View", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80" },
      { id: "act-dubai-frame", title: "Dubai Frame Bridge", price: "₹1,660", tag: "Landmark", image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=600&q=80" },
    ];

    const singaporeSpotlights = [
      { id: "act-universal-studios-sg", title: "Universal Studios Pass", price: "₹4,999", tag: "Theme Park", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80" },
      { id: "act-gardens-bay", title: "Gardens by the Bay", price: "₹2,879", tag: "Sights", image: "https://images.unsplash.com/photo-1506351421178-63b52a2d2562?auto=format&fit=crop&w=600&q=80" },
      { id: "act-singapore-night-safari", title: "Night Safari Tram", price: "₹3,450", tag: "Wildlife", image: "https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=600&q=80" },
    ];

    return (
      <View style={styles.sectionContainer}>
        {/* Country Filter Chips Bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipScroll}>
          {countries.map((c) => (
            <Pressable
              key={c}
              onPress={() => setSelectedTourCountry(c)}
              style={[
                styles.filterChip,
                selectedTourCountry === c && { backgroundColor: resolvedPrimary, borderColor: resolvedPrimary },
              ]}
            >
              <Text style={[styles.filterChipText, selectedTourCountry === c && { color: "#FFFFFF", fontWeight: "800" }]}>
                {c}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Best Cities to Visit */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Best Cities to Visit</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {bestCities.map((item) => (
            <Pressable
              key={item.city}
              onPress={() => onSelectCityFilter(item.city)}
              style={styles.cityCardSmall}
            >
              <Image source={{ uri: item.image }} style={styles.cityCardSmallImage} contentFit="cover" />
              <View style={styles.cityCardSmallOverlay}>
                <Text style={styles.cityCardSmallTitle}>{item.city}</Text>
                <Text style={styles.cityCardSmallCount}>{item.title}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Things to do in Dubai (Clean without enclosing box) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Things to Do in Dubai</Text>
          <Pressable onPress={() => onSelectCityFilter("Dubai")}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
          </Pressable>
        </View>
        <View style={{ gap: 8 }}>
          {dubaiSpotlights.map((spot) => (
            <Pressable
              key={spot.id}
              onPress={() => router.push({ pathname: "/tours/[id]" as any, params: { id: spot.id } })}
              style={styles.spotlightRow}
            >
              <Image source={{ uri: spot.image }} style={styles.spotlightThumb} contentFit="cover" />
              <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View>
                  <Text style={styles.spotlightTag}>{spot.tag}</Text>
                  <Text style={styles.spotlightTitle} numberOfLines={1}>{spot.title}</Text>
                </View>
                <Text style={styles.spotlightPrice}>{spot.price}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Must-Do Activities in Singapore */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Must-Do Activities in Singapore</Text>
          <Pressable onPress={() => onSelectCityFilter("Singapore")}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#2563EB" }}>View All →</Text>
          </Pressable>
        </View>
        <View style={{ gap: 8 }}>
          {singaporeSpotlights.map((spot) => (
            <Pressable
              key={spot.id}
              onPress={() => router.push({ pathname: "/tours/[id]" as any, params: { id: spot.id } })}
              style={styles.spotlightRow}
            >
              <Image source={{ uri: spot.image }} style={styles.spotlightThumb} contentFit="cover" />
              <View style={{ flex: 1, justifyContent: "space-between" }}>
                <View>
                  <Text style={[styles.spotlightTag, { color: "#16A34A" }]}>{spot.tag}</Text>
                  <Text style={styles.spotlightTitle} numberOfLines={1}>{spot.title}</Text>
                </View>
                <Text style={styles.spotlightPrice}>{spot.price}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  // ==========================================
  // 3) PACKAGE MODULE CONTENT (100% Unique)
  // ==========================================
  if (activeTab === "PACKAGE") {
    const scenicEscapes = [
      { name: "Kashmir", subtitle: "Paradise Valley", image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80" },
      { name: "Himachal", subtitle: "Pine Peaks", image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80" },
      { name: "Kerala", subtitle: "Lush Backwaters", image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80" },
      { name: "Maldives", subtitle: "Overwater Lagoons", image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=600&q=80" },
    ];

    const spiritualEscapes = [
      { name: "Varanasi & Ayodhya", image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80" },
      { name: "Dwarka & Somnath", image: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80" },
      { name: "Haridwar & Rishikesh", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80" },
    ];

    return (
      <View style={styles.sectionContainer}>
        {/* Banner */}
        <Pressable onPress={() => router.push({ pathname: "/packages/[id]" as any, params: { id: "pkg-dubai-explorer" } })} style={styles.packageHeroBanner}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80" }}
            style={styles.packageHeroImage}
            contentFit="cover"
          />
          <View style={styles.packageHeroOverlay}>
            <Text style={styles.packageHeroBadge}>EXCLUSIVE DEAL</Text>
            <Text style={styles.packageHeroTitle}>
              Dubai Budget Escape <Text style={{ color: "#FBBF24" }}>3 Nights</Text>
            </Text>
            <Text style={styles.packageHeroSubtitle}>Experience Dubai for less with desert safari & cruise.</Text>
          </View>
        </Pressable>

        {/* Scenic Escapes */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Explore Scenic Escapes</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {scenicEscapes.map((esc) => (
            <Pressable key={esc.name} onPress={() => router.push({ pathname: "/packages/[id]" as any, params: { id: "pkg-dubai-explorer" } })} style={styles.capsuleCard}>
              <Image source={{ uri: esc.image }} style={styles.capsuleImage} contentFit="cover" />
              <View style={styles.capsuleOverlay}>
                <Text style={styles.capsuleTitle}>{esc.name}</Text>
                <Text style={styles.capsuleSubtitle}>{esc.subtitle}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {/* Spiritual Escapes */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Spiritual Escapes at Best Prices</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {spiritualEscapes.map((sp) => (
            <Pressable key={sp.name} onPress={() => router.push({ pathname: "/packages/[id]" as any, params: { id: "pkg-kashmir-heaven" } })} style={styles.capsuleCard}>
              <Image source={{ uri: sp.image }} style={styles.capsuleImage} contentFit="cover" />
              <View style={styles.capsuleOverlay}>
                <Text style={styles.capsuleTitle}>{sp.name}</Text>
                <Text style={[styles.capsuleSubtitle, { color: "#FDE68A" }]}>Pure Veg Care</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // 4) RESTAURANTS (gujjutours.com/en/restaurants)
  // ==========================================
  if (activeTab === "RESTAURANT") {
    const dubaiRestaurants = [
      { name: "Rasoi Ghar Royal Thali", area: "Karama, Dubai", price: "₹850 / thali", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80", tag: "Royal Thali" },
      { name: "Atithi Pure Veg & Jain", area: "Karama, Dubai", price: "₹750 / thali", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", tag: "Gujju Favorite" },
      { name: "Rajdhani Thali House", area: "Bur Dubai", price: "₹890 / thali", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80", tag: "Khandani Thali" },
      { name: "Maharaja Bhog Veg", area: "Karama, Dubai", price: "₹950 / thali", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80", tag: "Bronze Platter" },
    ];

    return (
      <View style={styles.sectionContainer}>
        <View style={[styles.promoBrandBanner, { backgroundColor: "#451A03" }]}>
          <Text style={styles.promoBadge}>100% PURE VEG & JAIN GUARANTEE</Text>
          <Text style={styles.promoTitle}>
            Delicious Home Flavors <Text style={{ color: "#FBBF24" }}>Worldwide</Text>
          </Text>
          <Text style={styles.promoSubtitle}>
            Relish unlimited Gujarati Thalis, Kathiyawadi feasts, and pure Jain Satvik food at top global destinations.
          </Text>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Top Pure Veg & Jain Restaurants</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScrollRow}>
          {dubaiRestaurants.map((rest, idx) => (
            <Pressable key={idx} onPress={() => router.push({ pathname: "/restaurants/[id]" as any, params: { id: "rest-rasoi-ghar-dubai" } })} style={styles.capsuleCard}>
              <Image source={{ uri: rest.image }} style={styles.capsuleImage} contentFit="cover" />
              <View style={styles.capsuleOverlay}>
                <Text style={[styles.capsuleSubtitle, { color: "#FBBF24" }]}>{rest.tag}</Text>
                <Text style={styles.capsuleTitle}>{rest.name}</Text>
                <Text style={[styles.capsuleSubtitle, { color: "#FDE68A", fontWeight: "800" }]}>{rest.price}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 16,
  },
  recentSearchCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  pinIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#E0F2FE",
    alignItems: "center",
    justifyContent: "center",
  },
  boldCityName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  searchDateText: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 1,
  },
  miniActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  miniActionText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  promoBrandBanner: {
    backgroundColor: "#0F172A",
    borderRadius: 20,
    padding: 16,
  },
  promoBadge: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FBBF24",
    letterSpacing: 0.8,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 4,
  },
  promoSubtitle: {
    fontSize: 12,
    color: "#CBD5E1",
    marginTop: 4,
    lineHeight: 17,
  },
  bannerCtaBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  bannerCtaText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionHeaderTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  hScrollRow: {
    gap: 10,
    paddingVertical: 4,
  },
  hotelCard: {
    width: 140,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  hotelCardImage: {
    height: 95,
    width: "100%",
    backgroundColor: "#F1F5F9",
  },
  hotelCardBody: {
    padding: 8,
  },
  hotelCardTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },
  hotelCardSubtitle: {
    fontSize: 9,
    color: "#64748B",
    marginTop: 1,
  },
  hotelCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderColor: "#F1F5F9",
  },
  hotelCardPrice: {
    fontSize: 11,
    fontWeight: "900",
    color: "#0F172A",
  },
  hotelCardRating: {
    fontSize: 10,
    fontWeight: "800",
    color: "#D97706",
  },
  dualColMobile: {
    gap: 10,
  },
  dualRowDesktop: {
    flexDirection: "row",
    gap: 12,
  },
  dualCard: {
    height: 140,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#0F172A",
  },
  dualCardImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.6,
  },
  dualCardOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 14,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  dualCardKicker: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FBBF24",
    letterSpacing: 0.8,
  },
  dualCardTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 2,
  },
  dualCardSubtitle: {
    fontSize: 11,
    color: "#E2E8F0",
    marginTop: 2,
  },
  dualCardAction: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FBBF24",
    marginTop: 4,
  },
  cityCardSmall: {
    width: 130,
    height: 110,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#0F172A",
  },
  cityCardSmallImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.8,
  },
  cityCardSmallOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  cityCardSmallTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  cityCardSmallCount: {
    fontSize: 9,
    color: "#CBD5E1",
    marginTop: 1,
  },
  filterChipScroll: {
    gap: 6,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#334155",
  },
  spotlightRow: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  spotlightThumb: {
    width: 64,
    height: 52,
    borderRadius: 8,
  },
  spotlightTag: {
    fontSize: 9,
    fontWeight: "800",
    color: "#0284C7",
    textTransform: "uppercase",
  },
  spotlightTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 1,
  },
  spotlightPrice: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
  },
  packageHeroBanner: {
    height: 150,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#0F172A",
  },
  packageHeroImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.6,
  },
  packageHeroOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  packageHeroBadge: {
    fontSize: 9,
    fontWeight: "900",
    color: "#FBBF24",
    letterSpacing: 0.8,
  },
  packageHeroTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFFFFF",
    marginTop: 2,
  },
  packageHeroSubtitle: {
    fontSize: 11,
    color: "#E2E8F0",
    marginTop: 2,
  },
  capsuleCard: {
    width: 125,
    height: 155,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#0F172A",
  },
  capsuleImage: {
    ...StyleSheet.absoluteFill,
    opacity: 0.78,
  },
  capsuleOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  capsuleTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  capsuleSubtitle: {
    fontSize: 9,
    color: "#E2E8F0",
    marginTop: 1,
  },
});
