export function formatPrice(amount?: number | null, currency = "INR"): string {
  if (amount == null || amount <= 0) return "Price on request";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

export function isPriceOnRequest(amount?: number | null): boolean {
  return amount == null || amount <= 0;
}
