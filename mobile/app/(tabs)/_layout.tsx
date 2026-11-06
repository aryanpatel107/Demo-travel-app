import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { FontAwesome5 } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Navbar from '@/components/Navbar';
import { useBrandConfig } from '@/contexts/BrandConfigContext';
import { useWishlist } from '@/contexts/WishlistContext';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { branding } = useBrandConfig();
  const { wishlistCount } = useWishlist();
  const primaryColor = branding.primaryColor || '#2882c5';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: primaryColor,
        tabBarInactiveTintColor: '#64748B',
        header: () => <Navbar />,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          borderTopWidth: 1,
          height: Platform.select({
            ios: insets.bottom > 0 ? 76 + insets.bottom : 72,
            android: insets.bottom > 0 ? 72 + insets.bottom : 68,
            web: 76,
            default: 70,
          }),
          paddingBottom: Platform.select({
            ios: insets.bottom > 0 ? insets.bottom + 6 : 8,
            android: insets.bottom > 0 ? insets.bottom + 6 : 8,
            web: 8,
            default: 8,
          }),
          paddingTop: 6,
          overflow: 'visible',
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.06,
          shadowRadius: 10,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'visible',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          lineHeight: 14,
          marginTop: 2,
          marginBottom: 2,
          overflow: 'visible',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="home" size={size ? size - 4 : 18} color={color} />
          ),
        }}
      />
      {/* Destinations removed from footer tab bar as requested */}
      <Tabs.Screen
        name="destinations"
        options={{
          href: null,
          title: 'Destinations',
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Wishlist',
          tabBarBadge: wishlistCount > 0 ? wishlistCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: primaryColor,
            color: '#FFFFFF',
            fontSize: 10,
            lineHeight: 14,
          },
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="heart" size={size ? size - 4 : 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: 'My Bookings',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="ticket-alt" size={size ? size - 4 : 17} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="user-alt" size={size ? size - 4 : 17} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
