import React from "react";

export default function TransferSkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm animate-pulse flex flex-col justify-between h-full">
      {/* 16:10 Image Skeleton */}
      <div className="aspect-[16/10] w-full bg-slate-200" />

      {/* Body Skeleton */}
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="h-5 w-28 bg-slate-200 rounded-md mb-2.5" />
          <div className="h-5 w-full bg-slate-200 rounded mb-1.5" />
          <div className="h-5 w-3/4 bg-slate-200 rounded mb-2.5" />
          <div className="h-3.5 w-1/2 bg-slate-200 rounded mb-3" />

          {/* 3 chips skeleton */}
          <div className="grid grid-cols-3 gap-1.5 pt-3 border-t border-slate-100">
            <div className="h-6 bg-slate-100 rounded-lg" />
            <div className="h-6 bg-slate-100 rounded-lg" />
            <div className="h-6 bg-slate-100 rounded-lg" />
          </div>

          <div className="h-4 w-32 bg-slate-200 rounded mt-3" />
        </div>

        {/* Bottom price & CTA skeleton */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-3 w-10 bg-slate-200 rounded" />
            <div className="h-6 w-20 bg-slate-200 rounded" />
          </div>
          <div className="h-8 w-28 bg-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

