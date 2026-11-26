"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import * as Popover from "@radix-ui/react-popover";

export interface AutocompleteItem {
  id: string;
  name: string;
  label?: string;
  city?: string;
  country?: string;
  type?: string;
  subtitle?: string;
  count?: number;
}

export interface AutocompleteFieldProps {
  id?: string;
  label: string;
  placeholder?: string;
  caption?: string;
  value?: string;
  selectedId?: string;
  dataSource?: string | null;
  module?: string;
  required?: boolean;
  error?: string | null;
  allowCustom?: boolean;
  onChangeText?: (text: string) => void;
  rules?: {
    minChars?: number;
    debounceMs?: number;
    destinationTypes?: string[];
  };
  onSelect: (item: AutocompleteItem | null) => void;
  onClearError?: () => void;
}

const RECENT_KEY = "wanderly_recent_hotel_destinations";

function getRecentSearches(): AutocompleteItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(item: AutocompleteItem) {
  if (typeof window === "undefined") return;
  try {
    const recents = getRecentSearches().filter((x) => x.id !== item.id);
    recents.unshift(item);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recents.slice(0, 5)));
  } catch {
    // Ignore storage quota
  }
}

export default function AutocompleteField({
  id = "autocomplete-field",
  label,
  placeholder = "Search destination...",
  caption,
  value = "",
  selectedId,
  dataSource,
  module = "HOTEL",
  required = false,
  error: controlledError,
  allowCustom = false,
  onChangeText,
  rules,
  onSelect,
  onClearError,
}: AutocompleteFieldProps) {
  const [query, setQuery] = useState(value);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [results, setResults] = useState<AutocompleteItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [localError, setLocalError] = useState<string | null>(null);

  // Sync external value
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Cancel inflight fetch or debounce timer when module changes or on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [module]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const minChars = rules?.minChars ?? 2;
  const debounceMs = rules?.debounceMs ?? 250;

  const fetchSuggestions = useCallback(
    async (searchTerm: string) => {
      if (!dataSource) return;

      // Abort previous inflight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setIsLoading(true);
      setFetchError(null);

      try {
        const apiBase =
          process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
          "http://localhost:5019";
        const sep = dataSource.includes("?") ? "&" : "?";
        const endpoint = `${dataSource}${sep}q=${encodeURIComponent(
          searchTerm
        )}&module=${encodeURIComponent(module)}`;
        const url = endpoint.startsWith("http")
          ? endpoint
          : `${apiBase}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

        const res = await fetch(url, {
          signal: abortControllerRef.current.signal,
          headers: { "X-Brand": "wanderly" },
        });

        if (!res.ok) {
          throw new Error("Failed to load options");
        }

        const data: AutocompleteItem[] = await res.json();
        setResults(data);
        setActiveIndex(-1);
        setIsOpen(true);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setFetchError("Couldn't load. Retry");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    },
    [dataSource, module]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setLocalError(null);
    onClearError?.();
    onChangeText?.(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (val.trim().length < minChars) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      fetchSuggestions(val.trim());
    }, debounceMs);
  };

  const handleSelect = (item: AutocompleteItem) => {
    const text = item.name || item.label || "";
    setQuery(text);
    setLocalError(null);
    setIsOpen(false);
    saveRecentSearch(item);
    onChangeText?.(text);
    onSelect(item);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setLocalError(null);
    setIsOpen(false);
    onChangeText?.("");
    onSelect(null);
    inputRef.current?.focus();
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < results.length) {
        handleSelect(results[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleBlur = () => {
    // Check if query is typed but unselected
    setTimeout(() => {
      if (!allowCustom && query.trim() && !selectedId) {
        setLocalError("Please select a destination from the list");
      }
      setIsOpen(false);
    }, 200);
  };

  // Group results by type
  const groupedResults = results.reduce<Record<string, AutocompleteItem[]>>(
    (acc, item) => {
      const typeKey = (item.type || "other").toUpperCase();
      if (!acc[typeKey]) acc[typeKey] = [];
      acc[typeKey].push(item);
      return acc;
    },
    {}
  );

  const recentSearches = getRecentSearches();
  const displayError = controlledError || localError;

  return (
    <div className="relative flex-1 flex flex-col justify-end">
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Anchor asChild>
          <div
            className={`flex items-center h-[52px] w-full rounded-[10px] bg-neutral-50 border px-3 py-1.5 transition-all cursor-text ${
              displayError
                ? "border-rose-400 ring-2 ring-rose-200 bg-white"
                : isOpen
                ? "border-blue-500 ring-2 ring-blue-100 bg-white"
                : "border-neutral-200 hover:border-neutral-300"
            }`}
            onClick={() => inputRef.current?.focus()}
          >
            <span className="w-[18px] h-[18px] shrink-0 text-slate-400 mr-2 flex items-center justify-center text-sm">
              📍
            </span>
            <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
              <input
                id={id}
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-autocomplete="list"
                aria-invalid={Boolean(displayError)}
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (!query.trim() && recentSearches.length > 0) {
                    setIsOpen(true);
                  } else if (results.length > 0) {
                    setIsOpen(true);
                  }
                }}
                onBlur={handleBlur}
                placeholder={placeholder || "Where are you going?"}
                title={query || placeholder || "Where are you going?"}
                className="w-full bg-transparent p-0 text-[14px] font-semibold text-neutral-900 dark:text-slate-100 placeholder:text-neutral-500 dark:placeholder:text-slate-400 placeholder:font-normal focus:outline-none truncate"
              />
              <span
                title={caption || (query ? "Selected Destination" : "City, Airport or Landmark")}
                className="text-[11px] text-neutral-500 leading-tight truncate"
              >
                {caption || (query ? "Selected Destination" : "City, Airport or Landmark")}
              </span>
            </div>
            {!query && (
              <span className="ml-1 shrink-0 text-neutral-400 select-none pointer-events-none" aria-hidden="true">
                <svg className="w-4 h-4 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </span>
            )}
            {query && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                aria-label="Clear destination"
                className="ml-1 shrink-0 flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-[10px] text-slate-600 hover:bg-slate-300 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          <Popover.Content
            onOpenAutoFocus={(e) => e.preventDefault()}
            align="start"
            sideOffset={4}
            className="z-50 w-[300px] sm:w-[360px] max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl outline-none"
          >
            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 p-3 text-xs text-slate-500">
                <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                <span>Searching destinations...</span>
              </div>
            )}

            {/* Error State with Retry */}
            {fetchError && !isLoading && (
              <div className="p-3 text-center">
                <p className="text-xs font-semibold text-rose-600">{fetchError}</p>
                <button
                  type="button"
                  onClick={() => fetchSuggestions(query)}
                  className="mt-1.5 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Recent Searches (when query empty) */}
            {!query.trim() && recentSearches.length > 0 && !isLoading && (
              <div role="listbox" aria-label="Recent searches">
                <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Recent Searches
                </p>
                {recentSearches.map((item, idx) => (
                  <button
                    key={`recent-${item.id}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={item.id === selectedId}
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      {item.subtitle && (
                        <p className="text-[10px] text-slate-400">{item.subtitle}</p>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">🕒</span>
                  </button>
                ))}
              </div>
            )}

            {/* Grouped Results */}
            {results.length > 0 && !isLoading && (
              <div role="listbox" aria-label="Suggestions">
                {Object.entries(groupedResults).map(([groupName, items]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {groupName === "CITY"
                        ? "Destinations & Cities"
                        : groupName === "HOTEL"
                        ? "Hotels & Resorts"
                        : groupName}
                    </p>
                    {items.map((item) => {
                      const overallIndex = results.indexOf(item);
                      const isHighlighted = overallIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={item.id === selectedId}
                          onMouseEnter={() => setActiveIndex(overallIndex)}
                          onClick={() => handleSelect(item)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                            isHighlighted
                              ? "bg-blue-50 text-blue-900"
                              : "hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs">
                                {item.type === "hotel" ? "🏨" : "🏙️"}
                              </span>
                              <span className="text-xs font-bold">{item.name}</span>
                            </div>
                            {item.subtitle && (
                              <p className="text-[11px] text-slate-500 pl-4">
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                          {item.count !== undefined && item.count !== null && item.count > 0 && (
                            <span className="text-[10px] font-semibold text-blue-600 bg-blue-100/60 px-2 py-0.5 rounded-full">
                              {item.count} stays
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* Empty result message */}
            {query.trim().length >= minChars &&
              results.length === 0 &&
              !isLoading &&
              !fetchError && (
                <div className="p-3 text-center text-xs text-slate-500">
                  No destinations found matching &quot;{query}&quot;
                </div>
              )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {displayError && (
        <span className="mt-1 text-[11px] font-semibold text-rose-500">
          {displayError}
        </span>
      )}
    </div>
  );
}
