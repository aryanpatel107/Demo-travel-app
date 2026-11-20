// Demo exchange rates pegged to INR (Source: demo rates from GET /api/currency/rates)
const RATES_FROM_INR: Record<string, number> = {
  INR: 1.0,
  USD: 0.012,
  AED: 0.044,
  EUR: 0.011,
  GBP: 0.0095,
  SGD: 0.016,
  THB: 0.42,
  MYR: 0.055,
  VND: 300.0,
  EGP: 0.58,
};

let cachedDisplayCurrency: string = "INR";

if (typeof window !== "undefined") {
  try {
    const saved = window.localStorage.getItem("app_currency");
    if (saved) cachedDisplayCurrency = saved.toUpperCase();
    window.addEventListener("app_currency_change", (e: Event) => {
      const ce = e as CustomEvent<{ currency: string }>;
      if (ce.detail?.currency) {
        cachedDisplayCurrency = ce.detail.currency.toUpperCase();
      }
    });
  } catch {
    // Ignore storage/event errors
  }
}

export function getActiveDisplayCurrency(): string {
  if (typeof window !== "undefined") {
    try {
      const saved = window.localStorage.getItem("app_currency");
      if (saved) return saved.toUpperCase();
    } catch {
      // Fallback
    }
  }
  return cachedDisplayCurrency || "INR";
}

export function convertAmount(
  amount: number,
  fromCurrency = "INR",
  toCurrency = "INR"
): number {
  const from = (fromCurrency || "INR").toUpperCase();
  const to = (toCurrency || "INR").toUpperCase();
  if (from === to) return amount;

  const fromRate = RATES_FROM_INR[from] ?? 1.0;
  const toRate = RATES_FROM_INR[to] ?? 1.0;

  // Convert from source currency to INR, then to target currency
  const inrAmount = amount / fromRate;
  const converted = inrAmount * toRate;
  return Math.round(converted);
}

export function formatPrice(
  amount?: number | null,
  currency = "INR",
  targetDisplayCurrency?: string
): string {
  if (amount == null || amount <= 0) return "Price on request";

  const displayCur = (targetDisplayCurrency || getActiveDisplayCurrency() || "INR").toUpperCase();
  const converted = convertAmount(amount, currency, displayCur);

  try {
    return new Intl.NumberFormat(displayCur === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: displayCur,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${displayCur} ${converted.toLocaleString()}`;
  }
}

export function isPriceOnRequest(amount?: number | null): boolean {
  return amount == null || amount <= 0;
}
