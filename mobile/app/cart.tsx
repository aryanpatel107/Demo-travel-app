import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { theme } from "@/constants/theme";

interface CartItem {
  id: string;
  module: "TOUR" | "CARRENTAL" | "TRANSFER" | "HOTEL" | "PACKAGE";
  title: string;
  subtitle: string;
  price: number;
  quantity: number;
  currency: string;
}

export default function MobileCartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { branding, primaryColor, brandKey } = useBrandConfig();

  const isTripGo = brandKey === "travelpro";
  const primary = primaryColor || (isTripGo ? "#FF932C" : theme.colors.teal);
  const brandName = isTripGo ? "TripGoAsia" : (branding.name || "GujjuTours");
  const helplinePhone = isTripGo ? "+60174969786" : "+919875095616";
  const helplineDisplay = isTripGo ? "+6017 496 9786" : "+91 98750 95616";

  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = discountApplied ? subtotal * 0.1 : 0;
  const grandTotal = Math.max(0, subtotal - discount);

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.id === id) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleContactConcierge = () => {
    Linking.openURL(`https://wa.me/${helplinePhone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Hello ${brandName}, I need assistance with my booking.`)}`);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header Bar */}
      <View style={styles.header}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={12}
        >
          <Ionicons name="arrow-back" size={22} color="#1E293B" />
        </Pressable>
        <Text style={styles.headerTitle}>Shopping Cart</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {items.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconCircle, { backgroundColor: isTripGo ? "#FFF7ED" : "#F0FDFA" }]}>
              <Ionicons name="cart-outline" size={48} color={primary} />
            </View>
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptySubtitle}>
              You haven't added any bookings or experiences yet. Explore curated attractions, self-drive rentals, and private transfers!
            </Text>

            {/* Quick Explore Buttons */}
            <View style={styles.exploreGrid}>
              <Pressable
                style={[styles.exploreBtn, { borderColor: "#E2E8F0" }]}
                onPress={() => router.push("/tours" as never)}
              >
                <Ionicons name="compass" size={20} color={primary} />
                <Text style={styles.exploreBtnText}>Attractions</Text>
              </Pressable>

              <Pressable
                style={[styles.exploreBtn, { borderColor: "#E2E8F0" }]}
                onPress={() => router.push("/car-rental" as never)}
              >
                <FontAwesome5 name="car" size={18} color={primary} />
                <Text style={styles.exploreBtnText}>Car Rental</Text>
              </Pressable>

              <Pressable
                style={[styles.exploreBtn, { borderColor: "#E2E8F0" }]}
                onPress={() => router.push("/transfers" as never)}
              >
                <Ionicons name="airplane" size={20} color={primary} />
                <Text style={styles.exploreBtnText}>Transfers</Text>
              </Pressable>

              <Pressable
                style={[styles.exploreBtn, { borderColor: "#E2E8F0" }]}
                onPress={() => router.push("/hotels" as never)}
              >
                <Ionicons name="business" size={20} color={primary} />
                <Text style={styles.exploreBtnText}>Hotels</Text>
              </Pressable>
            </View>

            {/* Concierge Callout */}
            <View style={styles.conciergeBox}>
              <Ionicons name="chatbubbles" size={24} color="#16A34A" />
              <View style={styles.conciergeTextWrap}>
                <Text style={styles.conciergeTitle}>Need Custom Booking Help?</Text>
                <Text style={styles.conciergeSubtitle}>
                  Chat live with our Southeast Asia Concierge Team ({helplineDisplay})
                </Text>
              </View>
              <Pressable
                style={styles.chatBtn}
                onPress={handleContactConcierge}
              >
                <Text style={styles.chatBtnText}>Chat</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.activeCartContainer}>
            {/* List Cart Items */}
            {items.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Pressable onPress={() => handleRemove(item.id)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  </Pressable>
                </View>

                <View style={styles.itemBottomRow}>
                  <View style={styles.qtyControl}>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => handleUpdateQty(item.id, -1)}
                    >
                      <Text style={styles.qtyBtnText}>-</Text>
                    </Pressable>
                    <Text style={styles.qtyVal}>{item.quantity}</Text>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => handleUpdateQty(item.id, 1)}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                  </View>

                  <Text style={[styles.itemPrice, { color: primary }]}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}

            {/* Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Subtotal</Text>
                <Text style={styles.sumVal}>${subtotal.toFixed(2)}</Text>
              </View>
              {discountApplied && (
                <View style={styles.sumRow}>
                  <Text style={[styles.sumLabel, { color: "#16A34A" }]}>Promo Discount</Text>
                  <Text style={[styles.sumVal, { color: "#16A34A" }]}>-${discount.toFixed(2)}</Text>
                </View>
              )}
              <View style={[styles.sumRow, styles.sumTotalRow]}>
                <Text style={styles.sumTotalLabel}>Total Due</Text>
                <Text style={[styles.sumTotalVal, { color: primary }]}>${grandTotal.toFixed(2)}</Text>
              </View>

              <Pressable
                style={[styles.checkoutBtn, { backgroundColor: primary }]}
                onPress={() => Alert.alert("Checkout", "Proceeding to secure checkout.")}
              >
                <Text style={styles.checkoutBtnText}>Proceed to Checkout (${grandTotal.toFixed(2)})</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    backgroundColor: "#FFFFFF",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  content: {
    padding: 16,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 36,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 20,
    marginBottom: 28,
  },
  exploreGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    width: "100%",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  exploreBtn: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  exploreBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1E293B",
  },
  conciergeBox: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  conciergeTextWrap: {
    flex: 1,
  },
  conciergeTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },
  conciergeSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  chatBtn: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  chatBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  activeCartContainer: {
    gap: 14,
  },
  itemCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    gap: 12,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  itemSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  itemBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  qtyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  qtyVal: {
    fontSize: 13,
    fontWeight: "700",
    paddingHorizontal: 8,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: "800",
  },
  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    marginTop: 8,
    gap: 10,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  sumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sumLabel: {
    fontSize: 13,
    color: "#64748B",
  },
  sumVal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F172A",
  },
  sumTotalRow: {
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
    marginTop: 4,
  },
  sumTotalLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  sumTotalVal: {
    fontSize: 18,
    fontWeight: "900",
  },
  checkoutBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  checkoutBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});

