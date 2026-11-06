import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useAuth } from "./AuthContext";
import { useBrandConfig } from "./BrandConfigContext";
import { useToast } from "../components/ui/Toast";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../lib/apiClient";
import type { WishlistItem } from "../types/destination";

export interface UniversalWishlistItem {
  id: string;
  type: "destination" | "hotel" | "tour" | "package" | "transfer" | "visa" | "restaurant" | "flight" | "carrental" | "cruise" | "buildpackage";
  title: string;
  subtitle?: string;
  image: string;
  price?: string | number;
  rating?: number;
  link: string;
  badge?: string;
  location?: string;
  createdAt?: string;
}

export interface WishlistContextType {
  wishlist: WishlistItem[];
  universalItems: UniversalWishlistItem[];
  wishlistIds: Set<string>;
  wishlistCount: number;
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (destinationId: string) => Promise<boolean>;
  toggleItemWishlist: (item: UniversalWishlistItem) => boolean;
  removeItem: (id: string) => void;
  loading: boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | null>(null);

const PENDING_WISHLIST_KEY = "pending_wishlist_destination";
const STORAGE_KEY = "wanderly_universal_wishlist_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { brandKey } = useBrandConfig();
  const { showToast } = useToast();
  const router = useRouter();

  // Backend destinations wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  // Universal items (hotels, tours, packages, transfers, visas, restaurants)
  const [universalItems, setUniversalItems] = useState<UniversalWishlistItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);

  // Load universal items from AsyncStorage on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && isMounted) {
          const parsed: UniversalWishlistItem[] = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setUniversalItems(parsed);
            setWishlistIds((prev) => {
              const next = new Set(prev);
              parsed.forEach((item) => next.add(item.id));
              return next;
            });
          }
        }
      } catch (err) {
        console.warn("[Mobile Wishlist] Failed to read universal wishlist:", err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const saveUniversalItems = useCallback(async (items: UniversalWishlistItem[]) => {
    setUniversalItems(items);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.warn("[Mobile Wishlist] Failed to persist universal wishlist:", err);
    }
  }, []);

  // Fetch destination wishlist when user logs in or brand changes
  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setWishlist([]);
      setWishlistIds(() => {
        const next = new Set<string>();
        universalItems.forEach((item) => next.add(item.id));
        return next;
      });
      return;
    }

    try {
      setLoading(true);
      const items = await getWishlist(brandKey);
      setWishlist(items);
      setWishlistIds(() => {
        const next = new Set<string>();
        items.forEach((i) => next.add(i.destinationId));
        universalItems.forEach((item) => next.add(item.id));
        return next;
      });
    } catch (err) {
      console.error("[Mobile Wishlist] Failed to load wishlist:", err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, brandKey, universalItems]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  // Handle pending wishlist save after login
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    let isMounted = true;
    (async () => {
      try {
        const pendingId = await AsyncStorage.getItem(
          `${PENDING_WISHLIST_KEY}_${brandKey}`
        );
        if (pendingId) {
          await AsyncStorage.removeItem(`${PENDING_WISHLIST_KEY}_${brandKey}`);
          await addToWishlist(pendingId, brandKey);
          if (isMounted) {
            showToast("Saved to your wishlist!", "success");
            await refreshWishlist();
          }
        }
      } catch (err) {
        console.error("[Mobile Wishlist] Failed auto-save pending item:", err);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user, brandKey, showToast, refreshWishlist]);

  const isWishlisted = useCallback(
    (id: string) => {
      if (!isAuthenticated) return false;
      return wishlistIds.has(id) || universalItems.some((i) => i.id === id);
    },
    [isAuthenticated, wishlistIds, universalItems]
  );

  // Universal toggle for any module card
  const toggleItemWishlist = useCallback(
    (item: UniversalWishlistItem): boolean => {
      if (!isAuthenticated) {
        showToast("Please log in to save to your wishlist", "info");
        router.push("/login");
        return false;
      }

      const exists = wishlistIds.has(item.id) || universalItems.some((i) => i.id === item.id);

      if (exists) {
        const updated = universalItems.filter((i) => i.id !== item.id);
        saveUniversalItems(updated);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
        showToast(`Removed from wishlist`, "info");
        return false;
      } else {
        const newItem: UniversalWishlistItem = {
          ...item,
          createdAt: new Date().toISOString(),
        };
        const updated = [newItem, ...universalItems.filter((i) => i.id !== item.id)];
        saveUniversalItems(updated);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.add(item.id);
          return next;
        });
        showToast(`Saved to wishlist! ❤️`, "success");
        return true;
      }
    },
    [isAuthenticated, wishlistIds, universalItems, saveUniversalItems, showToast, router]
  );

  const removeItem = useCallback(
    (id: string) => {
      const updated = universalItems.filter((i) => i.id !== id);
      saveUniversalItems(updated);
      setWishlistIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      showToast("Removed from wishlist", "info");
    },
    [universalItems, saveUniversalItems, showToast]
  );

  const toggleWishlist = useCallback(
    async (destinationId: string): Promise<boolean> => {
      if (!isAuthenticated || !user) {
        try {
          await AsyncStorage.setItem(
            `${PENDING_WISHLIST_KEY}_${brandKey}`,
            destinationId
          );
        } catch (storageErr) {
          console.error("Failed to store pending destination:", storageErr);
        }
        router.push("/login");
        return false;
      }

      const wasWishlisted = wishlistIds.has(destinationId);

      // Optimistic update
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (wasWishlisted) {
          next.delete(destinationId);
        } else {
          next.add(destinationId);
        }
        return next;
      });

      if (wasWishlisted) {
        setWishlist((prev) =>
          prev.filter((item) => item.destinationId !== destinationId)
        );
      }

      try {
        if (wasWishlisted) {
          await removeFromWishlist(destinationId, brandKey);
          showToast("Removed from wishlist", "info");
        } else {
          const newItem = await addToWishlist(destinationId, brandKey);
          setWishlist((prev) => [
            newItem,
            ...prev.filter((i) => i.destinationId !== destinationId),
          ]);
          showToast("Added to wishlist", "success");
        }
        return !wasWishlisted;
      } catch (err: unknown) {
        // Rollback optimistic update
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (wasWishlisted) {
            next.add(destinationId);
          } else {
            next.delete(destinationId);
          }
          return next;
        });
        showToast("Failed to update wishlist", "error");
        await refreshWishlist();
        return wasWishlisted;
      }
    },
    [isAuthenticated, user, wishlistIds, brandKey, router, showToast, refreshWishlist]
  );

  const totalCount = isAuthenticated ? wishlist.length + universalItems.length : 0;

  const value = {
    wishlist: isAuthenticated ? wishlist : [],
    universalItems: isAuthenticated ? universalItems : [],
    wishlistIds: isAuthenticated ? wishlistIds : new Set<string>(),
    wishlistCount: totalCount,
    isWishlisted,
    toggleWishlist,
    toggleItemWishlist,
    removeItem,
    loading,
    refreshWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextType {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
