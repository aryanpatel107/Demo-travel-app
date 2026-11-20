"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ModuleHomePage from "@/components/home/ModuleHomePage";

function TransfersPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("TRANSFER"));
  }

  return <ModuleHomePage module="TRANSFER" />;
}

export default function TransfersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <TransfersPageContent />
    </Suspense>
  );
}
