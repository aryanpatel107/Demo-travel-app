import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const destination = searchParams.get("destination") || "";
  const destinationId = searchParams.get("destinationId") || "";

  // Attempt to fetch from backend tours list to compute live facets
  try {
    const backendUrl = `http://localhost:5019/api/tours?destination=${encodeURIComponent(destination)}&destinationId=${encodeURIComponent(destinationId)}`;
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

      // Compute categories
      const categoryMap = new Map<string, number>();
      items.forEach((item) => {
        const cat = item.category || item.Category;
        if (cat) {
          categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
        }
      });
      const categories = Array.from(categoryMap.entries()).map(([value, count]) => ({
        value,
        label: value,
        count,
      }));

      // Compute durations
      const durationMap = new Map<string, number>();
      items.forEach((item) => {
        const dur = item.duration || item.Duration;
        if (dur) {
          durationMap.set(dur, (durationMap.get(dur) || 0) + 1);
        }
      });
      const durations = Array.from(durationMap.entries()).map(([value, count]) => ({
        value,
        label: value,
        count,
      }));

      // Compute price range
      const prices = items
        .map((i) => Number(i.price || i.Price || 0))
        .filter((p) => p > 0);
      const min = prices.length > 0 ? Math.min(...prices) : 500;
      const max = prices.length > 0 ? Math.max(...prices) : 25000;
      const currency = items[0]?.currency || items[0]?.Currency || "INR";

      // Compute ratings
      const ratings = [
        { value: "4.5", label: "4.5+ Top Rated", count: items.filter((i) => (i.rating || i.Rating || 0) >= 4.5).length },
        { value: "4.0", label: "4.0+ Very Good", count: items.filter((i) => (i.rating || i.Rating || 0) >= 4.0).length },
        { value: "3.5", label: "3.5+ Good", count: items.filter((i) => (i.rating || i.Rating || 0) >= 3.5).length },
      ].filter((r) => r.count > 0);

      return NextResponse.json({
        categories,
        durations,
        priceRange: { min, max, currency },
        ratings,
      });
    }
  } catch {
    // Backend offline or timeout
  }

  // Fallback default facets for tours
  return NextResponse.json({
    categories: [
      { value: "Desert Safari", label: "Desert Safari", count: 4 },
      { value: "Observation Deck", label: "Observation Deck", count: 3 },
      { value: "Water Park", label: "Water Park", count: 2 },
      { value: "Culture & Architecture", label: "Culture & Architecture", count: 3 },
      { value: "Cruises & Boats", label: "Cruises & Boats", count: 2 },
    ],
    durations: [
      { value: "2 Hours", label: "2 Hours", count: 2 },
      { value: "4 Hours", label: "4 Hours", count: 3 },
      { value: "6 Hours", label: "6 Hours", count: 4 },
      { value: "Full Day", label: "Full Day", count: 3 },
    ],
    priceRange: { min: 499, max: 15999, currency: "INR" },
    ratings: [
      { value: "4.5", label: "4.5+ Top Rated", count: 8 },
      { value: "4.0", label: "4.0+ Very Good", count: 12 },
    ],
  });
}
