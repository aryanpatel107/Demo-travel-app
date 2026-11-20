"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ResultsLayout from "@/components/search/ResultsLayout";
import HotelCard, { HotelCardItem } from "@/components/hotels/HotelCard";

function HotelsPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("HOTEL"));
  }

  return (
    <ResultsLayout<HotelCardItem>
      module="HOTEL"
      endpoint="/api/hotels"
      renderCard={(hotel) => <HotelCard item={hotel} />}
    />
  );
}

export default function HotelsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <HotelsPageContent />
    </Suspense>
  );
}
