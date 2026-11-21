import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "INR";

  const fallbackRates: Record<string, number> = {
    INR: 1,
    AED: 0.044,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0095,
    SGD: 0.016,
    THB: 0.42,
    MYR: 0.054,
  };

  try {
    const backendUrl = `http://localhost:5019/api/currency/rates?base=${encodeURIComponent(base)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(backendUrl, {
      signal: controller.signal,
      headers: { "X-Brand": "wanderly" },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
  } catch {
    // Backend offline or timed out; use fallback
  }

  return NextResponse.json({
    baseCurrency: base,
    disclaimer: "demo rates",
    rates: fallbackRates,
  });
}
