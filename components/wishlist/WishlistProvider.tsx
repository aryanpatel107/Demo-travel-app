/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useToast } from "@/components/ui/Toast";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  type WishlistItem,
} from "@/lib/apiClient";

export interface UniversalWishlistItem {
  id: string;
  type: "destination" | "hotel" | "tour" | "package" | "transfer" | "visa" | "restaurant" | "flight" | "carrental" | "cruise";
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

interface WishlistContextType {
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

const LEGACY_STORAGE_KEY = "wanderly_universal_wishlist_v1";

function getUserStorageKey(user: any): string | null {
  if (!user) return null;
  const identifier = user.id || user.email || user.sub;
  return identifier ? `wanderly_universal_wishlist_${identifier}` : null;
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // Legacy / backend destinations wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  // Universal items (hotels, tours, packages, transfers, visas, restaurants, flights, cruises)
  const [universalItems, setUniversalItems] = useState<UniversalWishlistItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Sync state strictly with user session
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!user) {
      // STRICT LOGGED-OUT STATE: zero items, zero IDs, cannot see or mutate wishlist
      setWishlist([]);
      setUniversalItems([]);
      setWishlistIds(new Set());
      return;
    }

    // Authenticated: load user-scoped universal items
    const userKey = getUserStorageKey(user);
    if (!userKey) return;

    try {
      let stored = window.localStorage.getItem(userKey);
      // Migrate legacy if user key is empty but legacy key has items
      if (!stored) {
        const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) {
          stored = legacy;
          window.localStorage.setItem(userKey, legacy);
        }
      }

      if (stored) {
        const parsed: UniversalWishlistItem[] = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setUniversalItems(parsed);
          setWishlistIds((prev) => {
            const next = new Set(prev);
            parsed.forEach((item) => next.add(String(item.id)));
            return next;
          });
        }
      }
    } catch (e) {
      console.warn("Failed to read user universal wishlist:", e);
    }
  }, [user]);

  // Save universal items to localStorage scoped to current logged-in user
  const saveUniversalItems = useCallback(
    (items: UniversalWishlistItem[]) => {
      setUniversalItems(items);
      if (typeof window === "undefined" || !user) return;
      const userKey = getUserStorageKey(user);
      if (!userKey) return;
      try {
        window.localStorage.setItem(userKey, JSON.stringify(items));
      } catch (e) {
        console.warn("Failed to persist user universal wishlist:", e);
      }
    },
    [user]
  );

  // Fetch destination wishlist when user logs in
  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      setUniversalItems([]);
      setWishlistIds(new Set());
      return;
    }

    try {
      setLoading(true);
      const items = await getWishlist();
      setWishlist(items);
      setWishlistIds(() => {
        const next = new Set<string>();
        items.forEach((i) => next.add(String(i.destinationId)));
        universalItems.forEach((item) => next.add(String(item.id)));
        return next;
      });
    } catch {
      // Gracefully fall back to local universal items if backend is offline
      setWishlistIds(() => {
        const next = new Set<string>();
        universalItems.forEach((item) => next.add(String(item.id)));
        return next;
      });
    } finally {
      setLoading(false);
    }
  }, [user, universalItems]);

  useEffect(() => {
    if (user) {
      refreshWishlist();
    }
  }, [user]);

  const isWishlisted = useCallback(
    (id: string) => {
      if (!user || !id) return false;
      return wishlistIds.has(String(id));
    },
    [user, wishlistIds]
  );

  // Toggle ANY item (hotel, tour, package, transfer, visa, restaurant, destination)
  const toggleItemWishlist = useCallback(
    (item: UniversalWishlistItem): boolean => {
      if (!user) {
        showToast("Please log in to add items to your wishlist", "info");
        const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
        router.push(`/login?returnUrl=${returnUrl}`);
        return false;
      }

      const exists = wishlistIds.has(item.id);

      if (exists) {
        // Remove item
        const updated = universalItems.filter((i) => i.id !== item.id);
        saveUniversalItems(updated);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
        showToast(`Removed "${item.title}" from wishlist`, "info");
        return false;
      } else {
        // Add item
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
        showToast(`Saved "${item.title}" to wishlist! ❤️`, "success");
        return true;
      }
    },
    [user, wishlistIds, universalItems, saveUniversalItems, showToast, router]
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
      showToast("Item removed from wishlist", "info");
    },
    [universalItems, saveUniversalItems, showToast]
  );

  // Legacy Destination toggle
  const toggleWishlist = useCallback(
    async (destinationId: string): Promise<boolean> => {
      if (!user) {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("pending_wishlist_destination", destinationId);
        }
        showToast("Please log in to add items to your wishlist", "info");
        const returnUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
        router.push(`/login?returnUrl=${returnUrl}&saveWishlist=${encodeURIComponent(destinationId)}`);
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
        setWishlist((prev) => prev.filter((item) => item.destinationId !== destinationId));
      }

      try {
        if (wasWishlisted) {
          await removeFromWishlist(destinationId);
          showToast("Removed from wishlist", "info");
        } else {
          const newItem = await addToWishlist(destinationId);
          setWishlist((prev) => [newItem, ...prev.filter((i) => i.destinationId !== destinationId)]);
          showToast("Added to wishlist", "success");
        }
        return !wasWishlisted;
      } catch (err: unknown) {
        // Revert optimistic update on failure
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (wasWishlisted) {
            next.add(destinationId);
          } else {
            next.delete(destinationId);
          }
          return next;
        });
        await refreshWishlist();
        const msg = err instanceof Error ? err.message : "Failed to update wishlist";
        showToast(msg, "error");
        return wasWishlisted;
      }
    },
    [user, wishlistIds, showToast, router, refreshWishlist]
  );

  const emptySet = useMemo(() => new Set<string>(), []);

  const value = useMemo(
    () => ({
      wishlist: user ? wishlist : [],
      universalItems: user ? universalItems : [],
      wishlistIds: user ? wishlistIds : emptySet,
      wishlistCount: user ? wishlistIds.size : 0,
      isWishlisted,
      toggleWishlist,
      toggleItemWishlist,
      removeItem,
      loading,
      refreshWishlist,
    }),
    [
      user,
      wishlist,
      universalItems,
      wishlistIds,
      emptySet,
      isWishlisted,
      toggleWishlist,
      toggleItemWishlist,
      removeItem,
      loading,
      refreshWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
