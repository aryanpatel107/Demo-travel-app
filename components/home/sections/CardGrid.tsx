"use client";

import React from "react";
import type { ModuleHomeSection } from "@/types/module-home.types";
import { getCardComponent } from "../cards";

export interface CardGridProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any[];
  resolvedPrimary?: string;
}

export default function CardGrid({
  section,
  items,
  resolvedPrimary = "#0284c7",
}: CardGridProps) {
  const CardComponent = getCardComponent(section.cardType, section.module);
  const isTransferVehicle =
    (section.module || "").toUpperCase() === "TRANSFER" &&
    ((section.cardType || "").includes("vehicle") || section.id === "sec-transfer-vehicles");

  const displayItems = isTransferVehicle ? items.slice(0, 7) : items;

  return (
    <div
      className={`grid gap-5 sm:gap-6 ${
        isTransferVehicle
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      }`}
    >
      {displayItems.map((item, idx) => {
        const key = item.id || item.code || `grid-${idx}`;
        return (
          <div key={key} className="h-full flex flex-col">
            <CardComponent item={item} resolvedPrimary={resolvedPrimary} />
          </div>
        );
      })}
    </div>
  );
}
