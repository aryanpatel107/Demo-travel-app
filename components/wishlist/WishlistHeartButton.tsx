"use client";

import React from "react";
import { useWishlist, type UniversalWishlistItem } from "@/components/wishlist/WishlistProvider";

export interface WishlistHeartButtonProps {
  item: UniversalWishlistItem;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function WishlistHeartButton({
  item,
  className = "absolute top-3 right-3 z-10",
  size = "md",
}: WishlistHeartButtonProps) {
  const { isWishlisted, toggleItemWishlist } = useWishlist();
  const wishlisted = isWishlisted(String(item.id));

  const dim = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-8 h-8";
  const iconDim = size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4";

  return (
    <button
      type="button"
      id={`wishlist-btn-${item.id}`}
      aria-label={wishlisted ? `Remove ${item.title} from wishlist` : `Add ${item.title} to wishlist`}
      title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleItemWishlist(item);
      }}
      className={`${dim} rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${
        wishlisted
          ? "bg-rose-50 text-rose-500 scale-105 shadow-rose-100"
          : "bg-white/90 text-slate-600 hover:text-rose-500 hover:bg-white backdrop-blur-xs"
      } ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={wishlisted ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={wishlisted ? "0" : "2"}
        className={`${iconDim} transition-transform active:scale-75`}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
        />
      </svg>
    </button>
  );
}

export default WishlistHeartButton;
