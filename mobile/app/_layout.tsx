import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { LogBox, Platform } from 'react-native';
import 'react-native-reanimated';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Suppress benign development warnings
LogBox.ignoreLogs([
  '[Reanimated] Reduced motion setting is enabled',
  '"shadow*" style props are deprecated. Use "boxShadow".',
  'props.pointerEvents is deprecated. Use style.pointerEvents',
  'Cannot connect to Expo CLI',
]);

// On Web: Clean up benign warnings and handle Back-Forward Cache reconnection
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const origWarn = console.warn;
  console.warn = (...args: any[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (
      msg.includes('"shadow*" style props are deprecated') ||
      msg.includes('pointerEvents is deprecated') ||
      msg.includes('Reduced motion setting is enabled')
    ) {
      return;
    }
    origWarn.apply(console, args);
  };

  const origError = console.error;
  console.error = (...args: any[]) => {
    const msg = typeof args[0] === 'string' ? args[0] : '';
    if (
      msg.includes('Cannot connect to Expo CLI') ||
      msg.includes('Back-Forward Cache') ||
      msg.includes('WebSocket connection to')
    ) {
      return;
    }
    origError.apply(console, args);
  };

  window.addEventListener('pageshow', (event: any) => {
    if (event?.persisted) {
      window.location.reload();
    }
  });
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5,
    },
  },
});

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme } from '@/components/useColorScheme';
import { BrandConfigProvider } from '@/contexts/BrandConfigContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { ToastProvider } from '@/components/ui/Toast';
import { LocalizationProvider } from '@/contexts/LocalizationContext';
import BrandSplash from '@/components/brand/BrandSplash';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const colorScheme = useColorScheme();
  const pathname = usePathname();

  // On Web: prevent focused elements from getting stuck in aria-hidden screen containers during navigation
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
  }, [pathname]);

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          <ToastProvider>
            <BrandConfigProvider>
              <LocalizationProvider>
                <AuthProvider>
                  <WishlistProvider>
                    <Stack>
                      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                      <Stack.Screen name="about" options={{ title: "About", headerShown: true }} />
                      <Stack.Screen name="contact" options={{ title: "Contact Us", headerShown: true }} />
                      <Stack.Screen name="destinations/[id]" options={{ title: "Destination", headerShown: false }} />
                      <Stack.Screen name="hotels/index" options={{ title: "Hotels", headerShown: false }} />
                      <Stack.Screen name="hotels/[id]" options={{ title: "Hotel Details", headerShown: false }} />
                      <Stack.Screen name="tours/index" options={{ title: "Tours", headerShown: false }} />
                      <Stack.Screen name="tours/[id]" options={{ title: "Tour Details", headerShown: false }} />
                      <Stack.Screen name="packages/index" options={{ title: "Holiday Packages", headerShown: false }} />
                      <Stack.Screen name="packages/[id]" options={{ title: "Package Details", headerShown: false }} />
                      <Stack.Screen name="transfers/index" options={{ title: "Transfers", headerShown: false }} />
                      <Stack.Screen name="transfers/[id]" options={{ title: "Transfer Details", headerShown: false }} />
                      <Stack.Screen name="visas/index" options={{ title: "Visas", headerShown: false }} />
                      <Stack.Screen name="visas/[id]" options={{ title: "Visa Details", headerShown: false }} />
                      <Stack.Screen name="car-rental/index" options={{ title: "Car Rentals", headerShown: false }} />
                      <Stack.Screen name="car-rental/[id]" options={{ title: "Car Details", headerShown: false }} />
                      <Stack.Screen name="cruises/index" options={{ title: "Cruises", headerShown: false }} />
                      <Stack.Screen name="cruises/[id]" options={{ title: "Cruise Details", headerShown: false }} />
                      <Stack.Screen name="restaurants/[id]" options={{ title: "Restaurant Details", headerShown: false }} />
                      <Stack.Screen name="flights/index" options={{ title: "Flights", headerShown: false }} />
                      <Stack.Screen name="flights/enquiry" options={{ title: "Flight Enquiry", headerShown: false }} />
                      <Stack.Screen name="build-package" options={{ title: "Build Package", headerShown: false }} />
                      <Stack.Screen name="cart" options={{ title: "Cart", headerShown: false }} />
                      <Stack.Screen name="trips/create" options={{ title: "Plan a Trip", headerShown: false }} />
                      <Stack.Screen name="trips/[id]/index" options={{ title: "Trip Itinerary", headerShown: false }} />
                      <Stack.Screen name="trips/[id]/payment-success" options={{ title: "Payment Status", headerShown: false }} />
                      <Stack.Screen name="login" options={{ title: "Login", headerShown: false }} />
                      <Stack.Screen name="register" options={{ title: "Register", headerShown: false }} />
                    </Stack>
                    <BrandSplash />
                  </WishlistProvider>
                </AuthProvider>
              </LocalizationProvider>
            </BrandConfigProvider>
          </ToastProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
