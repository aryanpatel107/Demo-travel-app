"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ToastVariant = "success" | "error" | "info" | "warning";

export type ToastItem = {
  id: string;
  message: string;
  variant: ToastVariant;
  timestamp: number;
};

type ToastContextValue = {
  showToast: (message: string, variant?: ToastVariant) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Global helper to trigger toast from anywhere (event handlers, services, API callbacks)
 */
export function triggerToast(message: string, variant: ToastVariant = "info") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("app_toast", {
        detail: { message, variant },
      })
    );
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = "info") => {
    if (!message) return;
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newItem: ToastItem = {
      id,
      message,
      variant,
      timestamp: Date.now(),
    };

    setToasts((current) => {
      // Keep maximum 4 visible toasts
      const next = [...current, newItem];
      return next.slice(-4);
    });

    window.setTimeout(() => {
      dismissToast(id);
    }, 4000);
  }, [dismissToast]);

  // Listen to window-level custom events
  useEffect(() => {
    const handleEvent = (e: Event) => {
      const ce = e as CustomEvent<{ message: string; variant?: ToastVariant }>;
      if (ce.detail?.message) {
        showToast(ce.detail.message, ce.detail.variant || "info");
      }
    };

    window.addEventListener("app_toast", handleEvent);
    return () => window.removeEventListener("app_toast", handleEvent);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Floating Toast Notification Container (Top Right matching screenshot) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-5 top-5 z-[9999] flex flex-col gap-2.5 items-end max-w-md w-full sm:w-auto"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto inline-flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-[0_4px_24px_rgba(0,0,0,0.10)] border border-slate-100 transition-all duration-300 animate-in fade-in slide-in-from-top-2"
          >
            {/* Green Checkmark Circle matching screenshot */}
            {toast.variant === "success" && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#22c55e] text-white shadow-sm">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            )}

            {/* Error Circle */}
            {toast.variant === "error" && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ef4444] text-white shadow-sm">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            )}

            {/* Info Circle */}
            {toast.variant === "info" && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0284c7] text-white shadow-sm">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            )}

            {/* Warning Circle */}
            {toast.variant === "warning" && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f59e0b] text-white shadow-sm">
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            )}

            {/* Clean Message text matching screenshot */}
            <p className="text-sm sm:text-[15px] font-medium text-slate-800 tracking-normal whitespace-nowrap">
              {toast.message}
            </p>

            {/* Subtle dismiss button */}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="ml-1 text-slate-400 hover:text-slate-600 transition-colors text-xs font-bold p-0.5"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: (message: string, variant: ToastVariant = "info") => {
        triggerToast(message, variant);
      },
    };
  }
  return context;
}
