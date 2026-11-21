import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    durations: [
      { value: "3", label: "3 Nights", count: 3 },
      { value: "4", label: "4 Nights", count: 4 },
      { value: "5", label: "5 Nights", count: 3 },
      { value: "7", label: "7 Nights", count: 2 },
    ],
    ports: [
      { value: "Dubai", label: "Dubai, UAE", count: 5 },
      { value: "Singapore", label: "Singapore", count: 4 },
      { value: "Mumbai", label: "Mumbai, India", count: 3 },
      { value: "Barcelona", label: "Barcelona, Spain", count: 2 },
    ],
    priceRange: { min: 18000, max: 120000, currency: "INR" },
  });
}
