"use client";

import React from "react";
import type { ModuleHomeSection } from "@/types/module-home.types";

export interface ComparisonRow {
  feature: string;
  us: string | boolean;
  others: string | boolean;
}

export interface ComparisonData {
  title?: string;
  ourLabel?: string;
  othersLabel?: string;
  rows?: ComparisonRow[];
}

export interface ComparisonTableProps {
  section: ModuleHomeSection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: any;
  resolvedPrimary?: string;
}

export default function ComparisonTable({
  section,
  items,
  resolvedPrimary = "#0284c7",
}: ComparisonTableProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawObj: any = Array.isArray(items)
    ? (items[0]?.rows ? items[0] : { rows: items })
    : items || {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: any[] = rawObj.rows || [];
  const ourLabel =
    rawObj.ourLabel ||
    (rawObj.columns ? rawObj.columns[2] : "Our Dedicated Desk");
  const othersLabel =
    rawObj.othersLabel ||
    (rawObj.columns ? rawObj.columns[1] : "Standard Online Booking");

  if (!rows || rows.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs">
      <div className="p-5 bg-slate-50 border-b border-slate-200/80">
        <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
          {section.title || rawObj.title || "How We Compare"}
        </h4>
        {(section.subtitle || rawObj.subtitle) && (
          <p className="text-xs text-slate-500 mt-1">
            {section.subtitle || rawObj.subtitle}
          </p>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="py-3 px-4 font-bold text-slate-700 w-2/5">Feature</th>
              <th
                className="py-3 px-4 font-extrabold text-white w-3/10"
                style={{ backgroundColor: resolvedPrimary }}
              >
                ★ {ourLabel}
              </th>
              <th className="py-3 px-4 font-bold text-slate-500 w-3/10">
                {othersLabel}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => {
              const usVal = row.us ?? row.ours;
              const othersVal = row.others ?? row.standard;
              return (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {row.feature || row.name}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-700 bg-emerald-50/20">
                    {typeof usVal === "boolean"
                      ? usVal
                        ? "✓ Included"
                        : "✕"
                      : usVal}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {typeof othersVal === "boolean"
                      ? othersVal
                        ? "✓"
                        : "✕ Extra Cost / Self-Managed"
                      : othersVal}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
