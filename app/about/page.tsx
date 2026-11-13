"use client";

import Link from "next/link";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export default function AboutPage() {
  const { brandKey, branding } = useAppConfig();
  const isTechnoheaven =
    brandKey === "mytravel" ||
    (branding.name || "").toLowerCase().includes("techno");

  if (isTechnoheaven) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#00aacf]">
          Our story
        </p>
        <h1 className="mt-2 mb-6 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
          About Technoheaven
        </h1>
        <p className="text-base leading-relaxed text-slate-700">
          Technoheaven is a leading travel technology solution powering global travel distribution
          and curated holiday discovery. We connect travel agencies, corporate planners, and
          explorers worldwide with verified hotel inventory, global airfares, multi-country
          packages, private airport transfers, and express digital visa processing.
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-700">
          From the Scottish Highlands and ancient Cairo landmarks to Mediterranean islands and
          Dubai&apos;s waterfront resorts, Technoheaven delivers instant confirmations, transparent
          pricing, and 24/7 partner support across every stage of the journey.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Global Travel Technology</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Real-time wholesale booking feeds connecting hotels, airlines, transfers, and tours.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Curated Experiences</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Hand-picked global itineraries across Europe, Middle East, North Africa, and Asia.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900">Dedicated Partner Support</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Instant e-vouchers and responsive assistance at{" "}
              <Link href="/contact" className="font-semibold text-[#00aacf] underline">
                contact@technoheaven.com
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-coral">Our story</p>
      <h1 className="mt-2 mb-6 font-display text-2xl font-semibold text-ink sm:text-3xl">About Wanderly</h1>
      <p className="leading-relaxed text-ink/80">
        Wanderly is a travel planning platform built for explorers who want more than a
        checklist of tourist spots. We curate destinations based on real experiences,
        connect you with trip-planning tools, and help you turn inspiration into an
        itinerary. Whether you are chasing mountain trails or quiet coastlines, Wanderly
        is here to help you get there.
      </p>
      <p className="mt-4 leading-relaxed text-ink/80">
        This project is a demo Next.js application showcasing modern React patterns,
        TypeScript, and the App Router.
      </p>
    </section>
  );
}
