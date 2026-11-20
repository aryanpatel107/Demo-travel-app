"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function PackagesPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("PACKAGE"));
  }

  return <ModuleHomePage module="PACKAGE" />;
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PackagesPageContent />
    </Suspense>
  );
}
