"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { triggerToast } from "@/components/ui/Toast";

interface CartItem {
  id: string;
  title: string;
  image?: string;
  price: number;
  currency?: string;
  category?: string;
  date?: string;
  travelers?: string;
  quantity?: number;
}

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { brandKey, branding, primaryColor, contacts } = useAppConfig();

  const isTripGo =
    brandKey === "travelpro" ||
    (branding?.name || "").toLowerCase().includes("tripgo");
  const isTechnoheaven = brandKey === "mytravel";

  const resolvedPrimary = isTripGo ? "#FF932C" : primaryColor || "#2882c5";

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("travel_cart_items");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
          }
        }
      } catch { }
    }
  }, []);

  const handleRemoveItem = (id: string) => {
    const updated = cartItems.filter((item) => item.id !== id);
    setCartItems(updated);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("travel_cart_items", JSON.stringify(updated));
      } catch { }
    }
    triggerToast("Item removed from cart", "success");
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === "WELCOME10" || promoCode.trim().toUpperCase() === "TRIPGO10") {
      setPromoApplied(true);
    } else {
      alert("Invalid promo code. Try WELCOME10 or TRIPGO10 for 10% off!");
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0);
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const taxes = subtotal > 0 ? (subtotal - discount) * 0.06 : 0;
  const grandTotal = subtotal - discount + taxes;

  const currencySymbol = isTripGo ? "$" : "₹";

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      router.push("/trips/create");
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb & Title */}
        <div className="mb-6 sm:mb-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
            <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">Shopping Cart</span>
          </nav>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shopping Cart
            </h1>
            <span className="text-xs sm:text-sm font-bold text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
              {cartItems.length} {cartItems.length === 1 ? "Item" : "Items"}
            </span>
          </div>
        </div>

        {/* Empty State */}
        {mounted && cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-14 text-center shadow-sm max-w-2xl mx-auto">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-orange-500 text-3xl mb-5 shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-[#FF932C]">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
              Your cart is currently empty
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-8 leading-relaxed">
              Looks like you haven't added any tours, transfers, car rentals, or hotel stays yet. Explore our curated collections to start your journey!
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-xl mx-auto mb-8">
              <Link
                href="/tours"
                className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all group bg-slate-50/50 hover:bg-orange-50/30"
              >
                <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">🥽</span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-orange-600">Attractions</span>
              </Link>
              <Link
                href="/car-rental"
                className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all group bg-slate-50/50 hover:bg-orange-50/30"
              >
                <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">🚗</span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-orange-600">Car Rental</span>
              </Link>
              <Link
                href="/transfers"
                className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all group bg-slate-50/50 hover:bg-orange-50/30"
              >
                <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">🚕</span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-orange-600">Transfers</span>
              </Link>
              <Link
                href="/hotels"
                className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 hover:border-orange-400 hover:shadow-md transition-all group bg-slate-50/50 hover:bg-orange-50/30"
              >
                <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform">🏨</span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-orange-600">Hotels</span>
              </Link>
            </div>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:opacity-95"
              style={{ backgroundColor: resolvedPrimary }}
            >
              <span>Explore Home Destinations</span>
              <span>→</span>
            </Link>
          </div>
        ) : (
          /* Active Cart Items View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left 2 Cols: Cart Items */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between shadow-sm"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {item.image && !item.image.includes("/placeholders/") ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl object-cover shrink-0 bg-slate-100"
                      />
                    ) : (
                      <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-2xl shrink-0 text-white">
                        🛍️
                      </div>
                    )}
                    <div className="min-w-0">
                      {item.category && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-orange-600 mb-0.5 block">
                          {item.category}
                        </span>
                      )}
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {item.title}
                      </h3>
                      {item.date && (
                        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                          <span>📅</span> {item.date}
                        </p>
                      )}
                      {item.travelers && (
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <span>👥</span> {item.travelers}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 gap-2 shrink-0">
                    <div className="text-base sm:text-lg font-black text-slate-900">
                      {currencySymbol}{item.price.toFixed(2)}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors p-1"
                      title="Remove item"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              {/* Support Card */}
              <div className="bg-gradient-to-r from-orange-50/60 to-amber-50/40 rounded-2xl border border-orange-100 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📞</span>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Need Help Booking?</div>
                    <div className="text-[11px] text-slate-500">24/7 Concierge: {isTripGo ? "+6017 496 9786" : "+91 99988 87766"}</div>
                  </div>
                </div>
                <a
                  href={`tel:${isTripGo ? "+60174969786" : "+919998887766"}`}
                  className="rounded-full bg-white border border-orange-200 px-3.5 py-1.5 text-xs font-bold text-[#FF932C] hover:bg-orange-50 transition"
                >
                  Call Now
                </a>
              </div>
            </div>

            {/* Right 1 Col: Order Summary */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4 pb-3 border-b border-slate-100">
                Order Summary
              </h2>

              <div className="flex flex-col gap-2.5 text-xs text-slate-600 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">{currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span>Discount (10%)</span>
                    <span>-{currencySymbol}{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Taxes & Service (6%)</span>
                  <span className="font-bold text-slate-900">{currencySymbol}{taxes.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-100 pt-3 mt-1 flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total</span>
                  <span className="text-lg" style={{ color: resolvedPrimary }}>
                    {currencySymbol}{grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="mb-6 flex gap-2">
                <input
                  type="text"
                  placeholder="Promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-orange-400"
                />
                <button
                  type="submit"
                  className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                >
                  Apply
                </button>
              </form>

              {/* Checkout Button */}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full rounded-2xl py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:opacity-95 flex items-center justify-center gap-2"
                style={{ backgroundColor: resolvedPrimary }}
              >
                {isCheckingOut ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <span>→</span>
                  </>
                )}
              </button>

              {!isTechnoheaven && (
                <div className="mt-4 flex flex-col gap-2 text-[11px] text-slate-400 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-slate-500 font-medium">
                    <span>🔒</span> Secure 256-Bit SSL Encrypted Checkout
                  </div>
                  <div>Instant vouchers delivered directly to email</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

