import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const destination = searchParams.get("destination") || "";
  const destinationId = searchParams.get("destinationId") || "";

  // Attempt to fetch from backend packages list to compute live facets
  try {
    const backendUrl = `http://localhost:5019/api/packages?destination=${encodeURIComponent(destination)}&destinationId=${encodeURIComponent(destinationId)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(backendUrl, {
      signal: controller.signal,
      headers: { "X-Brand": "wanderly" },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const items: any[] = Array.isArray(data) ? data : data.items || [];

      // Compute nightsOptions
      const nightsMap = new Map<number, number>();
      items.forEach((item) => {
        const n = item.durationNights ?? item.DurationNights;
        if (typeof n === "number" && n > 0) {
          nightsMap.set(n, (nightsMap.get(n) || 0) + 1);
        }
      });
      const nightsOptions = Array.from(nightsMap.entries())
        .sort(([a], [b]) => a - b)
        .map(([value, count]) => ({
          value: String(value),
          label: `${value} Nights`,
          count,
        }));

      // Compute themes / categories
      const themeMap = new Map<string, number>();
      items.forEach((item) => {
        const badge = item.badge || item.Badge;
        if (badge) {
          themeMap.set(badge, (themeMap.get(badge) || 0) + 1);
        }
      });
      const categories = Array.from(themeMap.entries()).map(([value, count]) => ({
        value,
        label: value,
        count,
      }));

      // Compute price range
      const prices = items
        .map((i) => Number(i.price || i.Price || 0))
        .filter((p) => p > 0);
      const min = prices.length > 0 ? Math.min(...prices) : 4999;
      const max = prices.length > 0 ? Math.max(...prices) : 95000;
      const currency = items[0]?.currency || items[0]?.Currency || "INR";

      // Compute ratings
      const ratings = [
        { value: "4.5", label: "4.5+ Top Rated", count: items.filter((i) => (i.rating || i.Rating || 0) >= 4.5).length },
        { value: "4.0", label: "4.0+ Very Good", count: items.filter((i) => (i.rating || i.Rating || 0) >= 4.0).length },
        { value: "3.5", label: "3.5+ Good", count: items.filter((i) => (i.rating || i.Rating || 0) >= 3.5).length },
      ].filter((r) => r.count > 0);

      return NextResponse.json({
        nightsOptions,
        categories,
        priceRange: { min, max, currency },
        ratings,
      });
    }
  } catch {
    // Backend offline or timeout
  }

  // Fallback default facets for packages
  return NextResponse.json({
    nightsOptions: [
      { value: "3", label: "3 Nights", count: 3 },
      { value: "4", label: "4 Nights", count: 4 },
      { value: "5", label: "5 Nights", count: 5 },
      { value: "7", label: "7 Nights", count: 2 },
    ],
    categories: [
      { value: "Honeymoon", label: "Honeymoon", count: 3 },
      { value: "Family", label: "Family", count: 4 },
      { value: "Jain", label: "100% Jain Specials", count: 2 },
      { value: "Bestseller", label: "Bestseller", count: 5 },
      { value: "Luxury", label: "Luxury", count: 2 },
    ],
    priceRange: { min: 9999, max: 75000, currency: "INR" },
    ratings: [
      { value: "4.5", label: "4.5+ Top Rated", count: 6 },
      { value: "4.0", label: "4.0+ Very Good", count: 10 },
    ],
  });
}
