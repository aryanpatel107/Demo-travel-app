import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    stops: [
      { value: "direct", label: "Non-Stop Direct", count: 8 },
      { value: "1stop", label: "1 Stop", count: 12 },
      { value: "2stop", label: "2+ Stops", count: 4 },
    ],
    airlines: [
      { value: "Emirates", label: "Emirates", count: 6 },
      { value: "IndiGo", label: "IndiGo", count: 8 },
      { value: "Air India", label: "Air India", count: 5 },
      { value: "Etihad Airways", label: "Etihad Airways", count: 4 },
      { value: "Singapore Airlines", label: "Singapore Airlines", count: 3 },
    ],
    departureTimeBands: [
      { value: "morning", label: "Early Morning (00:00 - 06:00)", count: 4 },
      { value: "midday", label: "Morning / Midday (06:00 - 12:00)", count: 9 },
      { value: "afternoon", label: "Afternoon (12:00 - 18:00)", count: 7 },
      { value: "night", label: "Evening / Night (18:00 - 24:00)", count: 5 },
    ],
    arrivalTimeBands: [
      { value: "morning", label: "Morning Arrival", count: 6 },
      { value: "afternoon", label: "Afternoon Arrival", count: 10 },
      { value: "night", label: "Night Arrival", count: 8 },
    ],
    priceRange: { min: 4500, max: 48000, currency: "INR" },
  });
}
