import fs from 'fs';
import path from 'path';

const appDir = path.resolve('travel-app', 'app');

function ensureTopClient(code) {
  let cleaned = code.replace(/^"use client";?\s*/m, '').trimStart();
  return `"use client";\n` + cleaned;
}

// 1. HOTEL: app/hotels/[slug]/page.tsx
{
  const p = path.join(appDir, 'hotels', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  // Add imports if missing
  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Breadcrumb Nav
  const topNavRegex = /\{\/\* Top Breadcrumb Nav with dedicated Back button \*\/\}[\s\S]*?\{\/\* Title Header \*\/\}/;
  if (topNavRegex.test(code)) {
    code = code.replace(topNavRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={hotel.Name}
        chip={<span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">{hotel.PropertyCategory} • {hotel.StarRating}</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: hotel.Id || slug,
                type: "hotel",
                title: hotel.Name,
                subtitle: \`\${hotel.City}, \${hotel.Country}\`,
                image: (hotel.Images || [])[0] || "",
                price: \`\${hotel.Currency || "₹"} \${Number(hotel.PriceFrom || 0).toLocaleString()}\`,
                rating: hotel.Rating,
                link: \`/hotels/\${slug}\`,
                badge: hotel.Badge || hotel.StarRating,
                location: \`\${hotel.City}, \${hotel.Country}\`,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}`);
  }

  // Remove raw GPS text and replace with View on Map link
  const gpsRegex = /\{hotel\.Latitude && hotel\.Longitude \? \([\s\S]*?\<\/\>[\s\S]*?\) : null\}/;
  if (gpsRegex.test(code)) {
    code = code.replace(gpsRegex, `{hotel.Latitude && hotel.Longitude ? (
                <>
                  <span className="text-slate-300">•</span>
                  <a
                    href={\`https://www.google.com/maps/search/?api=1&query=\${encodeURIComponent(\`\${hotel.Name}, \${hotel.City}\`)}\`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-medium inline-flex items-center gap-1 text-xs sm:text-sm"
                  >
                    View on Map ↗
                  </a>
                </>
              ) : null}`);
  }

  // Replace inline gallery
  const galleryRegex = /\{\/\* 4 to 6 Image Gallery \*\/\}[\s\S]*?\{\/\* Main Grid: Content \(Left\) & Booking Sticky Sidebar \(Right\) \*\/\}/;
  if (galleryRegex.test(code)) {
    code = code.replace(galleryRegex, `{/* Unified Deduplicated Gallery */}
        <DetailGallery
          images={hotel.Images}
          title={hotel.Name}
          badge={hotel.Badge || hotel.StarRating}
        />

        {/* Main Grid: Content (Left) & Booking Sticky Sidebar (Right) */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated hotels/[slug]/page.tsx');
}

// 2. PACKAGE: app/packages/[slug]/page.tsx
{
  const p = path.join(appDir, 'packages', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Breadcrumb
  const topNavRegex = /\{\/\* Top Breadcrumb Nav with dedicated Back button \*\/\}[\s\S]*?\{\/\* Title Header \*\/\}/;
  if (topNavRegex.test(code)) {
    code = code.replace(topNavRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={pkg.Title}
        chip={<span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700 font-bold">{pkg.DurationDays > 0 ? \`\${pkg.DurationDays}D / \${pkg.DurationNights || (pkg.DurationDays - 1)}N\` : "Tour Package"}</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: pkg.Id || slug,
                type: "package",
                title: pkg.Title,
                subtitle: \`\${pkg.DurationDays > 0 ? \`\${pkg.DurationDays}D / \${pkg.DurationNights}N\` : "Holiday"} • \${(pkg.Destinations || []).join(", ")}\`,
                image: (pkg.Images || (pkg as any).images || [])[0] || "",
                price: \`\${pkg.Currency || "₹"} \${Number(pkg.Price || 0).toLocaleString()}\`,
                rating: pkg.Rating,
                link: \`/packages/\${slug}\`,
                badge: \`\${pkg.DurationDays > 0 ? \`\${pkg.DurationDays}D / \${pkg.DurationNights}N\` : "Holiday"}\`,
                location: (pkg.Destinations || [])[0] || "Holiday",
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}`);
  }

  // Replace inline gallery
  const galleryRegex = /\{\/\* 4 to 6 Image Gallery \*\/\}[\s\S]*?\{\/\* Main Grid \*\/\}[\s\S]*?\<div className=\"mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8\"\>/;
  if (galleryRegex.test(code)) {
    code = code.replace(galleryRegex, `{/* Unified Deduplicated Gallery */}
        <DetailGallery
          images={pkg.Images}
          title={pkg.Title}
          badge={pkg.Badge || \`\${pkg.DurationDays > 0 ? \`\${pkg.DurationDays}D / \${pkg.DurationNights}N\` : "Holiday"}\`}
        />

        {/* Main Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated packages/[slug]/page.tsx');
}

// 3. TOURS: app/tours/[slug]/page.tsx
{
  const p = path.join(appDir, 'tours', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Navigation
  const topNavRegex = /\{\/\* Top Navigation Bar with Dedicated Back button \*\/\}[\s\S]*?\{\/\* Title & Badge Header \*\/\}/;
  if (topNavRegex.test(code)) {
    code = code.replace(topNavRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={tour.Title}
        chip={<span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700 font-bold">{tour.Category || "Sightseeing Tour"}</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: tour.Id || slug,
                type: "tour",
                title: tour.Title,
                subtitle: \`\${tour.Duration || "Day Tour"} • \${tour.City}, \${tour.Country}\`,
                image: (images && images[0]) || "",
                price: \`\${tour.Currency || "₹"} \${Number(tour.Price || 0).toLocaleString()}\`,
                rating: tour.Rating,
                link: \`/tours/\${slug}\`,
                badge: tour.Duration || "Day Tour",
                location: \`\${tour.City}, \${tour.Country}\`,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* Title & Badge Header */}`);
  }

  // Replace Tour gallery section
  const tourGalleryRegex = /\{\/\* Main Photo Gallery \*\/\}[\s\S]*?\{\/\* Quick Experience Info Card \*\/\}/;
  if (tourGalleryRegex.test(code)) {
    code = code.replace(tourGalleryRegex, `{/* Unified Deduplicated Gallery */}
          <div className="lg:col-span-2">
            <DetailGallery
              images={images}
              title={tour.Title}
              badge={tour.Duration ? \`⏱ \${tour.Duration}\` : undefined}
            />
          </div>

          {/* Quick Experience Info Card */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated tours/[slug]/page.tsx');
}

// 4. CRUISES: app/cruises/[slug]/page.tsx
{
  const p = path.join(appDir, 'cruises', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Cruise Top Bar
  const cruiseTopRegex = /\{\/\* Top Bar with dedicated Back button \*\/\}[\s\S]*?\{\/\* Title Header \*\/\}/;
  if (cruiseTopRegex.test(code)) {
    code = code.replace(cruiseTopRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={cruise.Title}
        chip={<span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700 font-bold">{cruise.DurationNights} Nights • {cruise.CruiseLine}</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id,
                type: "tour",
                title: cruise.Title,
                subtitle: \`\${cruise.ShipName} • \${cruise.DeparturePort}\`,
                image: images[0],
                price: \`\${cruise.Currency || "₹"} \${Number(cruise.PriceFrom || 0).toLocaleString()}\`,
                rating: cruise.Rating,
                link: \`/cruises/\${slug}\`,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wish ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wish ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wish ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Title Header */}`);
  }

  // Replace cruise gallery
  const cruiseGalleryRegex = /\{\/\* Gallery \*\/\}[\s\S]*?\{\/\* Main Grid: Left Details, Right Sticky Booking Box \*\/\}/;
  if (cruiseGalleryRegex.test(code)) {
    code = code.replace(cruiseGalleryRegex, `{/* Unified Deduplicated Gallery */}
        <DetailGallery
          images={images}
          title={cruise.Title}
          badge={cruise.Badge || \`⚓ \${cruise.ShipName}\`}
        />

        {/* Main Grid: Left Details, Right Sticky Booking Box */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated cruises/[slug]/page.tsx');
}

// 5. TRANSFERS: app/transfers/[slug]/page.tsx
{
  const p = path.join(appDir, 'transfers', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Nav
  const topNavRegex = /\{\/\* Top Navigation Bar with dedicated Back button \*\/\}[\s\S]*?\{\/\* Title & Badge Header \*\/\}/;
  if (topNavRegex.test(code)) {
    code = code.replace(topNavRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={transfer.Title}
        chip={<span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 font-bold">✓ Instant Confirmation</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: transfer.Id || slug,
                type: "transfer",
                title: transfer.Title,
                subtitle: \`\${transfer.Route || "Transfer"} • \${transfer.City}\`,
                image: (images && images[0]) || "",
                price: \`\${primaryVehicle?.Price ? \`\${primaryVehicle.Currency || "₹"} \${primaryVehicle.Price}\` : "Best Rate"}\`,
                rating: transfer.Rating,
                link: \`/transfers/\${slug}\`,
                badge: transfer.City,
                location: \`\${transfer.City}, \${transfer.Country}\`,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        {/* Title & Badge Header */}`);
  }

  // Replace Gallery
  const trfGalleryRegex = /\{\/\* Main Photo Gallery \*\/\}[\s\S]*?\{\/\* Quick Booking Info Card \*\/\}/;
  if (trfGalleryRegex.test(code)) {
    code = code.replace(trfGalleryRegex, `{/* Unified Deduplicated Gallery */}
          <div className="lg:col-span-2">
            <DetailGallery
              images={images}
              title={transfer.Title}
              badge={transfer.City ? \`📍 \${transfer.City}\` : undefined}
            />
          </div>

          {/* Quick Booking Info Card */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated transfers/[slug]/page.tsx');
}

// 6. RESTAURANTS: app/restaurants/[slug]/page.tsx
{
  const p = path.join(appDir, 'restaurants', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Nav
  const topNavRegex = /\{\/\* Top Breadcrumb Nav with dedicated Back button \*\/\}[\s\S]*?\{\/\* Header \*\/\}/;
  if (topNavRegex.test(code)) {
    code = code.replace(topNavRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={restaurant.Name}
        chip={<span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 font-bold">{restaurant.PriceLevel} • Pure Veg & Jain</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: restaurant.Id || slug,
                type: "restaurant",
                title: restaurant.Name,
                subtitle: \`\${restaurant.Cuisine} • \${restaurant.City}\`,
                image: (restaurant.Images || (restaurant as any).images || [])[0] || "",
                price: restaurant.PriceLevel,
                rating: restaurant.Rating,
                link: \`/restaurants/\${slug}\`,
                badge: "Pure Veg & Jain",
                location: restaurant.City,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Header */}`);
  }

  // Deduplicate address
  const addrRegex = /📍 \{restaurant\.Address\}, \{restaurant\.City\}, \{restaurant\.Country\}/;
  if (addrRegex.test(code)) {
    code = code.replace(addrRegex, `📍 {restaurant.Address.includes(restaurant.City) ? \`\${restaurant.Address}, \${restaurant.Country}\` : \`\${restaurant.Address}, \${restaurant.City}, \${restaurant.Country}\`}`);
  }

  // Replace Gallery
  const restGalleryRegex = /\{\/\* Gallery \*\/\}[\s\S]*?\{\/\* Content & Sticky Reservation Grid \*\/\}/;
  if (restGalleryRegex.test(code)) {
    code = code.replace(restGalleryRegex, `{/* Unified Deduplicated Gallery */}
        <DetailGallery
          images={restaurant.Images}
          title={restaurant.Name}
          badge={restaurant.PriceLevel || "Pure Veg"}
        />

        {/* Content & Sticky Reservation Grid */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated restaurants/[slug]/page.tsx');
}

// 7. CAR RENTAL: app/car-rental/[slug]/page.tsx
{
  const p = path.join(appDir, 'car-rental', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Bar
  const carTopRegex = /\{\/\* Top Breadcrumb Bar \*\/\}[\s\S]*?\{\/\* Title Header \*\/\}/;
  if (carTopRegex.test(code)) {
    code = code.replace(carTopRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={title}
        chip={<span className="rounded-full bg-slate-900 px-3 py-1 text-white font-bold">{category} • Verified Fleet</span>}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6">
        {/* Title Header */}`);
  }

  // Replace Gallery
  const carGalleryRegex = /\{\/\* Gallery Card \*\/\}[\s\S]*?\{\/\* Key Specs Strip \*\/\}/;
  if (carGalleryRegex.test(code)) {
    code = code.replace(carGalleryRegex, `{/* Unified Deduplicated Gallery */}
            <DetailGallery
              images={images}
              title={title}
              badge={category}
            />

            {/* Key Specs Strip */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated car-rental/[slug]/page.tsx');
}

// 8. VISAS: app/visas/[slug]/page.tsx
{
  const p = path.join(appDir, 'visas', '[slug]', 'page.tsx');
  let code = fs.readFileSync(p, 'utf8');

  if (!code.includes('DetailGallery')) {
    code = code.replace(
      'import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";',
      `import { handleDetailBack, getModuleDisplayName, normalizeModuleKey } from "@/lib/navigation";\nimport { DetailGallery } from "@/components/detail/DetailGallery";\nimport { DetailTopBar } from "@/components/detail/DetailTopBar";`
    );
  }

  // Replace Top Bar
  const visaTopRegex = /\{\/\* Top Breadcrumb Nav with dedicated Back button \*\/\}[\s\S]*?\{\/\* Hero Section \*\/\}/;
  if (visaTopRegex.test(code)) {
    code = code.replace(visaTopRegex, `{/* Shared Single-Line Top Bar */}
      <DetailTopBar
        moduleKey={currentModule}
        itemTitle={visa.Title}
        chip={<span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 font-bold">{visa.SuccessRate || "99.4%"} Visa Approval</span>}
        rightAction={
          <button
            type="button"
            onClick={() =>
              toggleItemWishlist({
                id: visa.Id || slug,
                type: "visa",
                title: \`\${visa.Country} Tourist eVisa\`,
                subtitle: \`\${selectedType?.ProcessingTime || "Fast Track"} • \${visa.SuccessRate}% Success\`,
                image: visa.HeroImage || "",
                price: \`\${selectedType?.Currency || "₹"} \${lowestPrice.toLocaleString()}\`,
                rating: 4.9,
                link: \`/visas/\${slug}\`,
                badge: "eVisa Assistance",
                location: visa.Country,
              })
            }
            className={\`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-all shadow-sm \${wishlisted ? "border-rose-200 bg-rose-50 text-rose-600 font-bold" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}\`}
          >
            <span>{wishlisted ? "❤️" : "🤍"}</span>
            <span className="hidden sm:inline">{wishlisted ? "Saved" : "Save"}</span>
          </button>
        }
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-6">
        {/* Unified Deduplicated Gallery */}
        <div className="mb-6">
          <DetailGallery
            mainImage={visa.HeroImage}
            images={visa.Images}
            title={visa.Title}
            badge="Official eVisa Clearance"
          />
        </div>

        {/* Hero Section */}`);
  }

  fs.writeFileSync(p, ensureTopClient(code), 'utf8');
  console.log('Updated visas/[slug]/page.tsx');
}

