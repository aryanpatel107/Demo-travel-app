import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    entryTypes: [
      { value: "Single Entry", label: "Single Entry", count: 6 },
      { value: "Multiple Entry", label: "Multiple Entry", count: 4 },
      { value: "Transit", label: "Transit Visa", count: 2 },
    ],
    processingTimes: [
      { value: "24-48 Hours", label: "Express (24 - 48 Hours)", count: 5 },
      { value: "3-5 Days", label: "Standard (3 - 5 Days)", count: 7 },
      { value: "7-10 Days", label: "Regular (7 - 10 Days)", count: 3 },
    ],
    priceRange: { min: 2500, max: 18000, currency: "INR" },
  });
}
