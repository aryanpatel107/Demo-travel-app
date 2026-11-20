"use client";

import React, { Suspense } from "react";
import { useSearchParams, redirect } from "next/navigation";
import { getCanonicalModuleUrl } from "@/lib/navigation";
import ResultsLayout from "@/components/search/ResultsLayout";
import TransferCard from "@/components/transfers/TransferCard";
import type { TransferDetail } from "@/data/detailedModuleData";

function TransfersPageContent() {
  const searchParams = useSearchParams();
  const hasParams = Boolean(searchParams && searchParams.toString().length > 0);

  if (!hasParams) {
    redirect(getCanonicalModuleUrl("TRANSFER"));
  }

  return (
    <ResultsLayout<TransferDetail>
      module="TRANSFER"
      endpoint="/api/transfers"
      renderCard={(transfer) => <TransferCard transfer={transfer} />}
    />
  );
}

export default function TransfersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <TransfersPageContent />
    </Suspense>
  );
}
