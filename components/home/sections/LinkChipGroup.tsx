"use client";

import React from "react";
import Link from "next/link";
import type { ModuleLinkGroup } from "@/types/module-home.types";
import { useLocalization } from "@/components/localization/LocalizationContext";

export interface LinkChipGroupProps {
  items: ModuleLinkGroup[];
  resolvedPrimary?: string;
}

export default function LinkChipGroup({
  items,
}: LinkChipGroupProps) {
  const { translateText, t } = useLocalization();
  if (!items || items.length === 0) return null;

  // Deduplicate: a link-chip group id renders once per page
  const seenIds = new Set<string>();
  const uniqueItems = items.filter((group, idx) => {
    const key = group.id || group.groupTitle || group.title || `linkgroup-${idx}`;
    if (seenIds.has(key)) return false;
    seenIds.add(key);
    return true;
  });

  if (uniqueItems.length === 0) return null;

  return (
    <div className="space-y-6 pt-4 border-t border-slate-200/80">
      {uniqueItems.map((group, idx) => {
        const title = group.groupTitle || group.title || t("label.relatedSearches", "Related Searches");
        return (
          <div key={group.id || idx} className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {translateText(title)}
            </h4>
            <div className="flex flex-wrap gap-2">
              {group.links?.map((link, lIdx) => (
                <Link
                  key={link.id || lIdx}
                  href={link.href}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors border border-slate-200/50 hover:text-slate-900"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
