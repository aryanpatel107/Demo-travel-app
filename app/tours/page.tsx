"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ResultsLayout from "@/components/search/ResultsLayout";
import TourCard, { TourCardItem } from "@/components/tours/TourCard";

function ToursPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("TOUR"));
  }

  return (
    <ResultsLayout<TourCardItem>
      module="TOUR"
      endpoint="/api/tours"
      renderCard={(tour) => <TourCard item={tour} />}
    />
  );
}

export default function ToursPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <ToursPageContent />
    </Suspense>
  );
}
