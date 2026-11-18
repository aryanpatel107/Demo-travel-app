"use client";

import React from "react";
import { MODULE_SECTIONS_CONFIG } from "./moduleSections.config";
import ModuleSection from "./ModuleSection";
import CrossSellBlock from "./CrossSellBlock";
import SearchForm from "./SearchForm";

interface GujjuModuleSectionsProps {
  activeTab: string;
  resolvedPrimary?: string;
  demoItems?: unknown[];
  userTrips?: unknown[];
  loadingUserTrips?: boolean;
  user?: unknown;
  onSelectCityFilter?: (city: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onBookNow?: (item: any) => void;
}

export default function GujjuModuleSections({
  activeTab,
  resolvedPrimary = "#0284c7",
}: GujjuModuleSectionsProps) {
  const normalizedTab = (activeTab || "HOTEL").toUpperCase();
  const pageConfig = MODULE_SECTIONS_CONFIG[normalizedTab] || MODULE_SECTIONS_CONFIG.HOTEL;

  return (
    <div className="space-y-12">
      {/* ========================================================
          1) MODULE SEARCH FORMS (TRANSFER, TOUR, PACKAGE, FLIGHT)
          ======================================================== */}
      {normalizedTab === "TRANSFER" && (
        <div className="space-y-8">
          <SearchForm
            module="TRANSFER"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Three Trust Points: Reliable Transfers, Best Price Guarantee, 24/7 Assistance */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-sm">
              <span className="text-2xl mb-2 block">🛡️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Reliable Transfers</h4>
              <p className="text-xs text-slate-500 mt-1">
                Professional chauffeurs, flight tracking, and 60 minutes free airport wait time
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-sm">
              <span className="text-2xl mb-2 block">🏷️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Best Price Guarantee</h4>
              <p className="text-xs text-slate-500 mt-1">
                Fixed transparent fares including fuel, tolls, driver allowances, and taxes
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-sm">
              <span className="text-2xl mb-2 block">💬</span>
              <h4 className="text-sm font-extrabold text-slate-900">24/7 Assistance</h4>
              <p className="text-xs text-slate-500 mt-1">
                Round-the-clock WhatsApp support and live chauffeur dispatch tracking
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "TOUR" && (
        <div className="space-y-8">
          <SearchForm
            module="TOUR"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Three Trust Points: Instant Confirmation, Best Price Guarantee, Handpicked Experiences */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⚡</span>
              <h4 className="text-sm font-extrabold text-slate-900">Instant Confirmation</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Official digital e-tickets delivered straight to your email &amp; WhatsApp immediately after booking
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🏷️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Best Price Guarantee</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Direct negotiated rates with licensed tour operators and zero hidden credit card booking fees
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⭐</span>
              <h4 className="text-sm font-extrabold text-slate-900">Handpicked Experiences</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Expert local guides, air-conditioned transfers, and flexible cancellation on iconic attractions
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "PACKAGE" && (
        <div className="space-y-8">
          <SearchForm
            module="PACKAGE"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Three Trust Points: Customized Itineraries, All-Inclusive Pricing, Pure Veg & Jain Meals */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">✨</span>
              <h4 className="text-sm font-extrabold text-slate-900">Customized Itineraries</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Personalize every hotel, transfer, and day tour to match your family&apos;s travel pace
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🏷️</span>
              <h4 className="text-sm font-extrabold text-slate-900">All-Inclusive Pricing</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Clear transparent packages covering 4★/5★ hotels, daily breakfast, luxury transfers, and entry passes
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🥗</span>
              <h4 className="text-sm font-extrabold text-slate-900">Pure Veg &amp; Jain Meals</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Guaranteed Jain &amp; 100% vegetarian culinary arrangements across all international tours
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "FLIGHT" && (
        <div className="space-y-8">
          <SearchForm
            module="FLIGHT"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Four Trust Points: Instant Ticketing, No Hidden Fees, 24/7 Flight Support, Best Fare Guarantee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⚡</span>
              <h4 className="text-sm font-extrabold text-slate-900">Instant Ticketing</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Official PNR &amp; airline e-ticket issued directly to email and WhatsApp within minutes
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🏷️</span>
              <h4 className="text-sm font-extrabold text-slate-900">No Hidden Fees</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Transparent all-inclusive airfares with zero surprise convenience charges at final checkout
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">💬</span>
              <h4 className="text-sm font-extrabold text-slate-900">24/7 Flight Support</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Dedicated travel desk for flight schedule changes, baggage queries, and web check-in
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🛡️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Best Fare Guarantee</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Direct contracted airline inventory with price-match protection on commercial routes
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "VISA" && (
        <div className="space-y-8">
          <SearchForm
            module="VISA"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Four Trust Points: 99.4% Approval Rate, Express Processing, 100% Paperless Digital, No Hidden Government Fees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🛡️</span>
              <h4 className="text-sm font-extrabold text-slate-900">99.4% Approval Rate</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Expert document pre-screening and embassy compliance checking before submission
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⚡</span>
              <h4 className="text-sm font-extrabold text-slate-900">Express Processing</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Fast-track tourist &amp; business eVisa issuance within 24 to 72 hours for eligible countries
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">📋</span>
              <h4 className="text-sm font-extrabold text-slate-900">100% Paperless Digital</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Simple online document uploads, smartphone photo review, and dedicated visa managers
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🏷️</span>
              <h4 className="text-sm font-extrabold text-slate-900">No Hidden Fees</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                All-inclusive transparent pricing covering all embassy fees, taxes, and service charges
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "RESTAURANT" && (
        <div className="space-y-8">
          <SearchForm
            module="RESTAURANT"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Four Trust Points: 100% Pure Veg, Authentic Jain Kitchens, Verified Family Reviews, Prime Tourist Locations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🌿</span>
              <h4 className="text-sm font-extrabold text-slate-900">100% Pure Vegetarian</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Strictly verified pure vegetarian dining with zero meat, seafood, or egg contamination
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🥗</span>
              <h4 className="text-sm font-extrabold text-slate-900">Jain Maharaj Kitchens</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                No root vegetables, no onion, and no garlic prepared under traditional religious guidelines
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⭐</span>
              <h4 className="text-sm font-extrabold text-slate-900">Verified Family Reviews</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Genuine dining reviews and ratings from fellow Indian tourists and families
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">📍</span>
              <h4 className="text-sm font-extrabold text-slate-900">Prime Locations</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Conveniently situated near downtown attractions, shopping malls, and metro stations
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "BUILDPACKAGE" && (
        <div className="space-y-8">
          <SearchForm
            module="BUILDPACKAGE"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Four Trust Points: 100% Tailor-Made, Instant Dynamic Pricing, Pure Veg & Jain Guarantee, Single Checkout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🛠️</span>
              <h4 className="text-sm font-extrabold text-slate-900">100% Tailor-Made</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Choose and swap hotels, vehicles, and daily sightseeing freely to suit your pace
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⚡</span>
              <h4 className="text-sm font-extrabold text-slate-900">Dynamic Pricing</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Automatic real-time bundled calculation with exclusive package discount savings
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🥗</span>
              <h4 className="text-sm font-extrabold text-slate-900">Pure Veg &amp; Jain</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Seamless dietary coordination across hotels, restaurant transfers, and day excursions
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🤝</span>
              <h4 className="text-sm font-extrabold text-slate-900">Single Concierge</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                One consolidated itinerary, instant digital voucher, and 24/7 dedicated trip support
              </p>
            </div>
          </div>
        </div>
      )}

      {normalizedTab === "CRUISE" && (
        <div className="space-y-8">
          <SearchForm
            module="CRUISE"
            resolvedPrimary={resolvedPrimary}
          />

          {/* Four Trust Points: All-Inclusive Sailings, Jain & Indian Veg Dining, Premium Cabin Staterooms, Best Cruise Fare Guarantee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">⚓</span>
              <h4 className="text-sm font-extrabold text-slate-900">All-Inclusive Sailings</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Full-board dining, daily housekeeping, live entertainment, and oceanfront staterooms
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🥗</span>
              <h4 className="text-sm font-extrabold text-slate-900">Jain &amp; Veg Dining</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Dedicated pure vegetarian dining halls and certified Jain Maharaj kitchens on select sailings
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🛏️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Premium Staterooms</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Luxury interior, ocean-view, and private balcony suites with 24/7 dedicated room service
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-xs">
              <span className="text-2xl mb-2 block">🛡️</span>
              <h4 className="text-sm font-extrabold text-slate-900">Best Fare Guarantee</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Authorized direct cruise line partner booking with instant digital confirmation
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          2) DYNAMIC CONFIG-DRIVEN MODULE SECTIONS
          ======================================================== */}
      <div className="space-y-12">
        {pageConfig.sections.map((section) => (
          <ModuleSection
            key={section.id}
            config={section}
            resolvedPrimary={resolvedPrimary}
            activeModule={normalizedTab}
          />
        ))}
      </div>

      {/* ========================================================
          3) CROSS-SELL BLOCK (ON EVERY MODULE PAGE BEFORE FOOTER)
          ======================================================== */}
      <CrossSellBlock resolvedPrimary={resolvedPrimary} />
    </div>
  );
}
