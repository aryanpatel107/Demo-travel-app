import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    categories: [
      { value: "Sedan", label: "Executive Sedan", count: 4 },
      { value: "SUV", label: "Luxury SUV", count: 3 },
      { value: "Van", label: "Family Passenger Van", count: 2 },
      { value: "Minibus", label: "Executive Minibus", count: 2 },
    ],
    seatOptions: [
      { value: "4", label: "Up to 4 Passengers", count: 4 },
      { value: "6", label: "Up to 6 Passengers", count: 3 },
      { value: "8", label: "Up to 8 Passengers", count: 2 },
      { value: "14", label: "12+ Passengers", count: 2 },
    ],
    priceRange: { min: 1200, max: 15000, currency: "INR" },
  });
}
