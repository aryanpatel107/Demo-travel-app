import fs from "fs";

// 1. TOURS DETAIL PAGE
let tourCode = fs.readFileSync("travel-app/app/tours/[slug]/page.tsx", "utf-8");
if (!tourCode.includes("tour-key-specs")) {
  const tourSpecsSnippet = `
        {/* Key Specifications Grid */}
        <div id="tour-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl text-orange-600">⏱️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Duration</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{tour.Duration || "Half Day"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">👥</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Group Type</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">Small Group / Private</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">🗣️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Live Guide</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">English & Hindi Guides</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-xl text-purple-600">🎟️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Confirmation</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">Instant Mobile Voucher</strong>
            </div>
          </div>
        </div>
`;
  tourCode = tourCode.replace(
    '{/* Photo Gallery & Quick Info Grid */}',
    `${tourSpecsSnippet}\n        {/* Photo Gallery & Quick Info Grid */}`
  );
  fs.writeFileSync("travel-app/app/tours/[slug]/page.tsx", tourCode, "utf-8");
  console.log("Enhanced tours detail page");
}

// 2. PACKAGES DETAIL PAGE
let pkgCode = fs.readFileSync("travel-app/app/packages/[slug]/page.tsx", "utf-8");
if (!pkgCode.includes("pkg-key-specs")) {
  const pkgSpecsSnippet = `
        {/* Key Specifications Grid */}
        <div id="pkg-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">📅</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Duration</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{pkg.DurationDays}D / {pkg.DurationNights}N</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">🏨</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Stay Tier</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{pkg.HotelsIncluded?.length || 2} Luxury Hotels</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">🍽️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Meals</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">Breakfast & Dinners</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">🚗</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Transfers</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">Private AC Cab</strong>
            </div>
          </div>
        </div>
`;
  pkgCode = pkgCode.replace(
    '{/* 4 to 6 Image Gallery */}',
    `${pkgSpecsSnippet}\n        {/* 4 to 6 Image Gallery */}`
  );
  fs.writeFileSync("travel-app/app/packages/[slug]/page.tsx", pkgCode, "utf-8");
  console.log("Enhanced packages detail page");
}

// 3. HOTELS DETAIL PAGE
let hotelCode = fs.readFileSync("travel-app/app/hotels/[slug]/page.tsx", "utf-8");
if (!hotelCode.includes("hotel-key-specs")) {
  const hotelSpecsSnippet = `
        {/* Key Specifications Grid */}
        <div id="hotel-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">⭐</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Category</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{hotel.StarRating || "5-Star Luxury"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">🛎️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Front Desk</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">24/7 Concierge Desk</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">🕒</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Check-in / Out</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">14:00 In • 12:00 Out</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-xl text-rose-600">🛡️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Cancellation</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">Free Cancellation Opt</strong>
            </div>
          </div>
        </div>
`;
  hotelCode = hotelCode.replace(
    '{/* 4 to 6 Image Gallery */}',
    `${hotelSpecsSnippet}\n        {/* 4 to 6 Image Gallery */}`
  );
  fs.writeFileSync("travel-app/app/hotels/[slug]/page.tsx", hotelCode, "utf-8");
  console.log("Enhanced hotels detail page");
}

// 4. VISAS DETAIL PAGE
let visaCode = fs.readFileSync("travel-app/app/visas/[slug]/page.tsx", "utf-8");
if (!visaCode.includes("visa-key-specs")) {
  const visaSpecsSnippet = `
        {/* Key Specifications Grid */}
        <div id="visa-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">⏱️</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Processing Time</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.ProcessingTime || "24 to 72 Hours"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">📅</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Max Stay</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.StayDuration || "30 Days"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">🛂</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Entry Mode</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{selectedType?.EntryType || "Single Entry"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-xl text-purple-600">📄</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Submission</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">100% Online Paperless</strong>
            </div>
          </div>
        </div>
`;
  visaCode = visaCode.replace(
    '{/* Content & Sticky Form */}',
    `${visaSpecsSnippet}\n\n        {/* Content & Sticky Form */}`
  );
  fs.writeFileSync("travel-app/app/visas/[slug]/page.tsx", visaCode, "utf-8");
  console.log("Enhanced visas detail page");
}

// 5. RESTAURANTS DETAIL PAGE
let restCode = fs.readFileSync("travel-app/app/restaurants/[slug]/page.tsx", "utf-8");
if (!restCode.includes("rest-key-specs")) {
  const restSpecsSnippet = `
        {/* Key Specifications Grid */}
        <div id="rest-key-specs" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-xl text-orange-600">🍲</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Cuisine Type</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{restaurant.CuisineType || "Indian Multi-Cuisine"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">🌱</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Dietary Care</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{restaurant.DietaryOptions || "Pure Veg & Jain Options"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">⏰</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Opening Hours</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{restaurant.OpeningHours || "11:30 AM - 11:00 PM"}</strong>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3.5 border border-slate-200/80 shadow-sm flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-xl text-rose-600">📍</span>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">City Location</span>
              <strong className="text-xs sm:text-sm font-black text-slate-800">{restaurant.City || "Prime Downtown"}</strong>
            </div>
          </div>
        </div>
`;
  restCode = restCode.replace(
    '{/* Gallery */}',
    `${restSpecsSnippet}\n        {/* Gallery */}`
  );
  fs.writeFileSync("travel-app/app/restaurants/[slug]/page.tsx", restCode, "utf-8");
  console.log("Enhanced restaurants detail page");
}

