"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { ModuleHomeLayout } from "@/types/module-home.types";

export interface UseModuleHomeResult {
  data: ModuleHomeLayout | null;
  loading: boolean;
  error: Error | null;
  retry: () => void;
  isEmpty: boolean;
}

export function useModuleHome(module: string): UseModuleHomeResult {
  const normalizedModule = (module || "HOTEL").toUpperCase();
  const [data, setData] = useState<ModuleHomeLayout | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [tick, setTick] = useState<number>(0);

  const abortControllerRef = useRef<AbortController | null>(null);

  const retry = useCallback(() => {
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // No keepPreviousData: reset data to null immediately on module change
    setData(null);
    setLoading(true);
    setError(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:5019";
    const directUrl = `${apiBase}/api/module-home/${encodeURIComponent(normalizedModule)}`;
    const localProxyUrl = `/api/module-home/${encodeURIComponent(normalizedModule)}`;

    async function loadLayout() {
      try {
        let res: Response;
        try {
          res = await fetch(directUrl, {
            signal: controller.signal,
            headers: { "X-Brand": "wanderly" },
            cache: "no-store",
          });
          if (!res.ok) throw new Error(`Backend status ${res.status}`);
        } catch {
          // If direct fetch fails or is blocked by CORS/network, fall back to local proxy route
          res = await fetch(localProxyUrl, {
            signal: controller.signal,
            cache: "no-store",
          });
          if (!res.ok) throw new Error(`Proxy status ${res.status}`);
        }

        const text = await res.text();
        if (!text || !text.trim()) throw new Error("Empty response received from module home API");
        let json: ModuleHomeLayout;
        try {
          json = JSON.parse(text);
        } catch {
          throw new Error("Invalid JSON received from module home API");
        }

        if (!controller.signal.aborted) {
          // Strict verification: only commit data if response matches current normalizedModule
          if (json.module?.toUpperCase() === normalizedModule) {
            setData(json);
            setError(null);
          }
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        const e = err instanceof Error ? err : new Error("Failed to load module home layout");
        setError(e);
        setData(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadLayout();

    return () => {
      controller.abort();
    };
  }, [normalizedModule, tick]);

  const isEmpty = !loading && (!data || !data.sections || data.sections.length === 0);

  return {
    data,
    loading,
    error,
    retry,
    isEmpty,
  };
}

export default useModuleHome;
