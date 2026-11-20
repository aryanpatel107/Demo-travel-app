"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ResultsLayout from "@/components/search/ResultsLayout";
import PackageCard, { PackageItem } from "@/components/packages/PackageCard";

function PackagesPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("PACKAGE"));
  }

  return (
    <ResultsLayout<PackageItem>
      module="PACKAGE"
      endpoint="/api/packages"
      renderCard={(pkg) => <PackageCard item={pkg} />}
    />
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PackagesPageContent />
    </Suspense>
  );
}
