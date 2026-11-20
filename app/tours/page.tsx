"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function ToursPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("TOUR"));
  }

  return <ModuleHomePage module="TOUR" />;
}

export default function ToursPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <ToursPageContent />
    </Suspense>
  );
}
