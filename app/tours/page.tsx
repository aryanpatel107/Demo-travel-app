"use client";

import React, { Suspense } from "react";
import ModuleHomePage from "@/components/home/ModuleHomePage";

export default function ToursPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <ModuleHomePage module="TOUR" />
    </Suspense>
  );
}
