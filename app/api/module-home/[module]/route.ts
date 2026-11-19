import { NextRequest, NextResponse } from "next/server";

const APP_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5019";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const normalized = (module || "HOTEL").toUpperCase();

  const brandHeader = request.headers.get("x-brand") || "wanderly";
  const url = `${APP_API_BASE_URL}/api/module-home/${encodeURIComponent(normalized)}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Brand": brandHeader,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: `Failed to fetch module home from backend: ${res.statusText}` },
        { status: res.status }
      );
    }

    const text = await res.text();
    if (!text || !text.trim()) {
      return NextResponse.json(
        { message: "Empty response from backend" },
        { status: 502 }
      );
    }

    try {
      const data = JSON.parse(text);
      return NextResponse.json(data);
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON response from backend" },
        { status: 502 }
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { message: `Backend unreachable: ${message}` },
      { status: 502 }
    );
  }
}
