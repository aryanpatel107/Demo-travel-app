"use client";

import React from "react";

export interface SwapButtonProps {
  onSwap: () => void;
  title?: string;
  className?: string;
}

export default function SwapButton({
  onSwap,
  title = "Swap locations",
  className = "",
}: SwapButtonProps) {
  return (
    <button
      type="button"
      onClick={onSwap}
      title={title}
      aria-label={title}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-300 transition-all cursor-pointer ${className}`}
    >
      <span className="text-sm font-bold select-none">⇄</span>
    </button>
  );
}
