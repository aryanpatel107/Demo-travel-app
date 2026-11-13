import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useBrandConfig } from '@/contexts/BrandConfigContext';
import { useAuth } from '@/contexts/AuthContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useToast } from '@/components/ui/Toast';

export default function ProfileScreen() {
  const { branding, brandKey, switchBrand } = useBrandConfig();
  const { user, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const { showToast } = useToast();

  const handleLogoutWithToast = async () => {
    await logout();
    showToast("Signed out successfully", "info");
  };

  const primaryColor = branding.primaryColor || '#2882c5';
  const isGujju = brandKey === 'wanderly';
  const isTechnoheaven = brandKey === 'mytravel';

  const hotlinePhone = isGujju
    ? '+919875095616'
    : isTechnoheaven
    ? '+97141234567'
    : '+15550100002';
  const hotlineDisplay = isGujju
    ? '+91 9875095616'
    : isTechnoheaven
    ? '+971 4 123 4567'
    : '+1 555 010 0002';
  const supportEmail = isGujju
    ? 'booking@gujjutours.com'
    : isTechnoheaven
    ? 'contact@technoheaven.com'
    : 'info@tripgoasia.com';
  const whatsappClean = hotlinePhone.replace(/[^\d]/g, '') || '97141234567';

  const handleCall = () => {
    Linking.openURL(`tel:${hotlinePhone}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${supportEmail}`);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Hello ${branding.name || 'Support'}, I am inquiring from the mobile app regarding my travel plans.`
    );
    Linking.openURL(`https://wa.me/${whatsappClean}?text=${text}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { maxWidth: 860, width: '100%', alignSelf: 'center' },
      ]}
    >
      {/* User Header */}
      <View style={[styles.headerCard, { borderTopColor: primaryColor }]}>
        <View style={[styles.avatarCircle, { backgroundColor: primaryColor + '20' }]}>
          <FontAwesome5 name="user-alt" size={28} color={primaryColor} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>{user ? user.name : 'Welcome Traveler'}</Text>
          <Text style={styles.userEmail}>{user ? user.email : 'Guest Member'}</Text>
          <View style={[styles.brandBadge, { backgroundColor: primaryColor + '15' }]}>
            <Text style={[styles.brandBadgeText, { color: primaryColor }]}>
              {isGujju
                ? '🇮🇳 GujjuTours Member'
                : isTechnoheaven
                ? '🌐 Technoheaven Member'
                : '🌏 TripGoAsia Member'}
            </Text>
          </View>
        </View>
      </View>

      {/* 24/7 Hotline Support Card */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="support-agent" size={22} color={primaryColor} />
          <Text style={styles.sectionTitle}>24/7 Customer Care & Assistance</Text>
        </View>
        <Text style={styles.sectionSubtitle}>
          {isTechnoheaven
            ? 'Need help with global hotel reservations, partner airfares, multi-country packages, or express e-visas? Speak with our concierge team anytime.'
            : 'Need help with custom holiday packages, Jain meal options, or voucher verification? Speak with our travel experts anytime.'}
        </Text>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: primaryColor }]}
            onPress={handleCall}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="phone-alt" size={14} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Call Hotline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#25D366' }]}
            onPress={handleWhatsApp}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="whatsapp" size={16} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#0F172A' }]}
            onPress={handleEmail}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="envelope" size={14} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Email</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.supportMeta}>
          <Text style={styles.supportMetaText}>
            Direct Line: <Text style={{ fontWeight: '700' }}>{hotlineDisplay}</Text>
          </Text>
          <Text style={styles.supportMetaText}>
            Email: <Text style={{ fontWeight: '700' }}>{supportEmail}</Text>
          </Text>
        </View>
      </View>

      {/* Quick Navigation Cards */}
      <View style={styles.menuCard}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(tabs)/trips')}
        >
          <View style={[styles.menuIconBox, { backgroundColor: '#EEF2FF' }]}>
            <FontAwesome5 name="ticket-alt" size={16} color="#4F46E5" />
          </View>
          <View style={styles.menuTextBox}>
            <Text style={styles.menuTitle}>My Bookings & Vouchers</Text>
            <Text style={styles.menuSubtitle}>View confirmed trips and printable vouchers</Text>
          </View>
          <FontAwesome5 name="chevron-right" size={14} color="#94A3B8" />
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/(tabs)/wishlist')}
        >
          <View style={[styles.menuIconBox, { backgroundColor: '#FFF1F2' }]}>
            <FontAwesome5 name="heart" size={16} color="#E11D48" />
          </View>
          <View style={styles.menuTextBox}>
            <Text style={styles.menuTitle}>Saved Wishlist</Text>
            <Text style={styles.menuSubtitle}>{wishlistCount} hotels, tours & packages saved</Text>
          </View>
          <FontAwesome5 name="chevron-right" size={14} color="#94A3B8" />
        </TouchableOpacity>

        <View style={styles.menuDivider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push('/flights/enquiry' as any)}
        >
          <View style={[styles.menuIconBox, { backgroundColor: '#ECFDF5' }]}>
            <FontAwesome5 name="plane" size={16} color="#059669" />
          </View>
          <View style={styles.menuTextBox}>
            <Text style={styles.menuTitle}>Flight Fare Enquiry</Text>
            <Text style={styles.menuSubtitle}>Request customized domestic & international fares</Text>
          </View>
          <FontAwesome5 name="chevron-right" size={14} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Multi-Brand Switcher (hidden on locked Technoheaven app) */}
      {!isTechnoheaven && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="globe-asia" size={18} color={primaryColor} />
            <Text style={styles.sectionTitle}>Platform Brand Switcher</Text>
          </View>
          <Text style={styles.sectionSubtitle}>
            Preview the travel application as GujjuTours (INR, Jain/Pure Veg care) or TripGoAsia (USD, Asian boutique experiences).
          </Text>

          <View style={styles.brandSwitchRow}>
            <TouchableOpacity
              style={[
                styles.brandOption,
                isGujju && { borderColor: primaryColor, backgroundColor: primaryColor + '10' },
              ]}
              onPress={() => switchBrand('wanderly')}
            >
              <Text style={styles.brandOptionFlag}>🇮🇳</Text>
              <Text style={[styles.brandOptionTitle, isGujju && { color: primaryColor, fontWeight: '700' }]}>
                GujjuTours
              </Text>
              <Text style={styles.brandOptionSub}>INR (₹) • Pure Veg</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.brandOption,
                !isGujju && { borderColor: '#FF932C', backgroundColor: '#FF932C10' },
              ]}
              onPress={() => switchBrand('travelpro')}
            >
              <Text style={styles.brandOptionFlag}>🌏</Text>
              <Text
                style={[
                  styles.brandOptionTitle,
                  !isGujju && { color: '#FF932C', fontWeight: '700' },
                ]}
              >
                TripGoAsia
              </Text>
              <Text style={styles.brandOptionSub}>USD ($) • Asia Stays</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Trust & Care Badges */}
      <View style={styles.trustCard}>
        <View style={styles.trustItem}>
          <FontAwesome5 name="shield-alt" size={18} color="#059669" />
          <View style={styles.trustTextBox}>
            <Text style={styles.trustTitle}>100% Verified Stays & Tours</Text>
            <Text style={styles.trustDesc}>Every property and tour is handpicked and inspected.</Text>
          </View>
        </View>

        <View style={styles.trustItem}>
          <FontAwesome5
            name={isTechnoheaven ? "ticket-alt" : "utensils"}
            size={18}
            color="#D97706"
          />
          <View style={styles.trustTextBox}>
            <Text style={styles.trustTitle}>
              {isTechnoheaven ? "Instant Global E-Vouchers" : "Pure Veg & Jain Friendly Care"}
            </Text>
            <Text style={styles.trustDesc}>
              {isTechnoheaven
                ? "Automated confirmation and real-time reservation sync across hotels, flights, and transfers."
                : "Dedicated meal counters and kitchen arrangements on demand."}
            </Text>
          </View>
        </View>

        <View style={styles.trustItem}>
          <FontAwesome5 name="headset" size={18} color="#2563EB" />
          <View style={styles.trustTextBox}>
            <Text style={styles.trustTitle}>Post-Booking Peace of Mind</Text>
            <Text style={styles.trustDesc}>Dedicated coordinator assigned for your entire trip duration.</Text>
          </View>
        </View>
      </View>

      {/* Auth action */}
      {user ? (
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogoutWithToast}>
          <FontAwesome5 name="sign-out-alt" size={16} color="#DC2626" />
          <Text style={styles.logoutBtnText}>Sign Out of Account</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.loginBtn, { backgroundColor: primaryColor }]}
          onPress={() => router.push('/login')}
        >
          <FontAwesome5 name="sign-in-alt" size={16} color="#FFFFFF" />
          <Text style={styles.loginBtnText}>Sign In / Create Account</Text>
        </TouchableOpacity>
      )}

      {/* Footer Meta */}
      <Text style={styles.versionText}>
        {isTechnoheaven
          ? "Technoheaven Mobile App • v1.0.0"
          : `${branding.name || "GujjuTours"} Mobile App • v1.0.0 (Production Build)`}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderTopWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
    }),
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  userEmail: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  brandBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 2px 6px rgba(0,0,0,0.04)' },
    }),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 14,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 6,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  supportMeta: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    gap: 4,
  },
  supportMetaText: {
    fontSize: 12,
    color: '#475569',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 2px 6px rgba(0,0,0,0.04)' },
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuTextBox: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  brandSwitchRow: {
    flexDirection: 'row',
    gap: 12,
  },
  brandOption: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  brandOptionFlag: {
    fontSize: 22,
    marginBottom: 4,
  },
  brandOptionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  brandOptionSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  trustCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    gap: 14,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trustTextBox: {
    flex: 1,
  },
  trustTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  trustDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
    marginBottom: 20,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
    marginBottom: 20,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 10,
  },
});
