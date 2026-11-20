"use client";

import React, { Suspense, useEffect } from "react";
import { useSearchParams, useRouter, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function FlightsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const flightId =
    searchParams?.get("flightId") ||
    searchParams?.get("flight") ||
    searchParams?.get("id");

  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("FLIGHT"));
  }

  useEffect(() => {
    if (flightId) {
      router.replace(`/flights/${encodeURIComponent(flightId)}`);
    }
  }, [flightId, router]);

  if (flightId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-500">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent" />
          <p className="mt-3 text-sm font-semibold">Redirecting to flight details...</p>
        </div>
      </div>
    );
  }

  return <ModuleHomePage module="FLIGHT" />;
}

export default function FlightsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <FlightsPageContent />
    </Suspense>
  );
}
