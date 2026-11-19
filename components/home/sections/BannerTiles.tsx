"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { ModuleHomeSection, ModuleBanner } from "@/types/module-home.types";

export interface BannerTilesProps {
  section: ModuleHomeSection;
  items: ModuleBanner[];
  resolvedPrimary?: string;
}

export default function BannerTiles({
  items,
  resolvedPrimary = "#0284c7",
}: BannerTilesProps) {
  if (!items || items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {items.map((banner, idx) => (
        <Link
          key={banner.id || idx}
          href={banner.href || "#"}
          className="relative aspect-16/9 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all border border-slate-200/80 group flex flex-col justify-end p-5 sm:p-6"
        >
          <Image
            src={banner.imageUrl || "/placeholders/banner.svg"}
            alt={banner.title || "Banner"}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
          <div className="relative z-10">
            <h4 className="text-white font-extrabold text-base sm:text-lg drop-shadow-xs line-clamp-2">
              {banner.title}
            </h4>
            <span
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-lg text-white shadow-xs"
              style={{ backgroundColor: resolvedPrimary }}
            >
              Explore Now →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
