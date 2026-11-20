"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function HotelsPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("HOTEL"));
  }

  return <ModuleHomePage module="HOTEL" />;
}

export default function HotelsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <HotelsPageContent />
    </Suspense>
  );
}
