import React, { Suspense } from "react";
import ModuleResultsPage from "@/components/results/ModuleResultsPage";

export default function RestaurantsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50/50" />}>
      <ModuleResultsPage module="RESTAURANT" />
    </Suspense>
  );
}
