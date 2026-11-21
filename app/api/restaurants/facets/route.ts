import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({
    cuisines: [
      { value: "Gujarati Thali", label: "Gujarati Thali", count: 8 },
      { value: "Jain Special", label: "100% Jain Specials", count: 6 },
      { value: "North Indian", label: "North Indian / Punjabi", count: 7 },
      { value: "South Indian", label: "South Indian", count: 5 },
      { value: "Pan-Asian", label: "Pan-Asian Vegetarian", count: 4 },
      { value: "Italian", label: "Italian / Wood-Fired Pizza", count: 3 },
    ],
    dietaryOptions: [
      { value: "Pure Vegetarian", label: "100% Pure Vegetarian", count: 12 },
      { value: "Jain Available", label: "Guaranteed Jain Counter", count: 10 },
      { value: "Swaminarayan", label: "Swaminarayan Friendly", count: 6 },
      { value: "Vegan", label: "Vegan Friendly", count: 4 },
    ],
    priceLevels: [
      { value: "$", label: "$ · Casual Dining", count: 5 },
      { value: "$$", label: "$$ · Mid-Range", count: 8 },
      { value: "$$$", label: "$$$ · Fine Dining", count: 4 },
    ],
    ratings: [
      { value: "4.5", label: "4.5+ Excellent", count: 7 },
      { value: "4.0", label: "4.0+ Very Good", count: 12 },
    ],
  });
}
