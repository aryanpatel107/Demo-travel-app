import fs from "fs";

// 1. Update travel-app/components/home/GujjuModuleSections.tsx
let gujju = fs.readFileSync("travel-app/components/home/GujjuModuleSections.tsx", "utf-8");

// Ensure formatRating is imported
gujju = gujju.replace(
  'import { handleImageError, getModulePlaceholder } from "@/lib/images";',
  'import { handleImageError, getModulePlaceholder, formatRating } from "@/lib/images";'
);

// Define fallback constants for tours and spiritual packages if not present
if (!gujju.includes("FALLBACK_SINGAPORE_ACTIVITIES")) {
  const fallbacksSnippet = `
const FALLBACK_SINGAPORE_ACTIVITIES = [
  {
    id: "act-singapore-universal-studios",
    title: "Universal Studios Singapore One-Day Pass",
    price: "₹5,200",
    rating: 4.9,
    badge: "Theme Park",
    tag: "Sentosa Island",
    image: "https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-gardens-bay",
    title: "Gardens by the Bay: Flower Dome & Cloud Forest",
    price: "₹3,400",
    rating: 4.9,
    badge: "Nature & Flora",
    tag: "Marina Bay",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-night-safari",
    title: "Singapore Night Safari Tram Adventure",
    price: "₹3,800",
    rating: 4.8,
    badge: "Wildlife",
    tag: "Mandai Reserve",
    image: "https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-sentosa-cable",
    title: "Sentosa Mount Faber Cable Car Sky Pass",
    price: "₹2,400",
    rating: 4.8,
    badge: "Scenic Ride",
    tag: "HarbourFront",
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-marina-skypark",
    title: "Marina Bay Sands SkyPark Observation Deck",
    price: "₹2,650",
    rating: 4.9,
    badge: "Skyline View",
    tag: "57th Floor",
    image: "https://images.unsplash.com/photo-1508964942454-1a56651d54ac?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
  {
    id: "act-singapore-clarke-bumboat",
    title: "Singapore River Clarke Quay Historic Bumboats Cruise",
    price: "₹1,950",
    rating: 4.8,
    badge: "River Cruise",
    tag: "Clarke Quay",
    image: "https://images.unsplash.com/photo-1539656363693-53415bcac9bb?auto=format&fit=crop&w=1200&q=80",
    city: "Singapore",
  },
];

const FALLBACK_BALI_ACTIVITIES = [
  {
    id: "act-bali-nusa-penida-speedboat",
    title: "Nusa Penida West Island Speedboat Day Tour & Kelingking Cliff",
    price: "₹4,600",
    rating: 4.9,
    badge: "Island Tour",
    tag: "Kelingking Beach",
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-ubud-swing",
    title: "Ubud Jungle Swing & Tegalalang Rice Terraces Experience",
    price: "₹2,800",
    rating: 4.9,
    badge: "Adventure",
    tag: "Ubud Terraces",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-mount-batur-jeep",
    title: "Mount Batur Sunrise 4WD Jeep Trek & Natural Hot Spring",
    price: "₹3,900",
    rating: 4.9,
    badge: "Sunrise Safari",
    tag: "Kintamani Volcano",
    image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&h=800&q=80&rot=0",
    city: "Bali",
  },
  {
    id: "act-bali-tanah-lot-kecak",
    title: "Tanah Lot & Uluwatu Sunset Temple Tour with Kecak Fire Dance",
    price: "₹3,200",
    rating: 4.8,
    badge: "Cultural Sunset",
    tag: "Sea Temple",
    image: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-watersports-benoa",
    title: "Tanjung Benoa Watersports: Parasailing, Jet Ski & Banana Boat",
    price: "₹3,500",
    rating: 4.8,
    badge: "Watersports",
    tag: "Nusa Dua Coast",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    city: "Bali",
  },
  {
    id: "act-bali-handara-gate-temple",
    title: "Ulun Danu Beratan Lake Temple & Handara Iconic Gate Tour",
    price: "₹3,100",
    rating: 4.9,
    badge: "Highland Lakes",
    tag: "Bedugul",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&h=800&q=80&rot=0",
    city: "Bali",
  },
];

const FALLBACK_SPIRITUAL_PACKAGES = [
  {
    pkgId: "pack-kashi-ayodhya-prayagraj",
    name: "Varanasi & Ayodhya",
    subtitle: "5D / 4N • Kashi Vishwanath & Ram Mandir",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
  },
  {
    pkgId: "pack-haridwar-rishikesh",
    name: "Haridwar & Rishikesh",
    subtitle: "4D / 3N • Ganga Aarti & Ashram Retreat",
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
  },
  {
    pkgId: "pack-dwarka-somnath",
    name: "Dwarka & Somnath",
    subtitle: "4D / 3N • Jagat Mandir & Jyotirlinga",
    image: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80",
  },
  {
    pkgId: "pack-tirupati-balaji",
    name: "Tirupati Balaji",
    subtitle: "3D / 2N • VIP Sheegra Darshan Yatra",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
  },
  {
    pkgId: "pack-shirdi-shani-shingnapur",
    name: "Shirdi Sai Baba",
    subtitle: "3D / 2N • Samadhi Mandir & Shani Shingnapur",
    image: "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=800&q=80",
  },
  {
    pkgId: "pack-palitana-girnar",
    name: "Palitana Shatrunjaya",
    subtitle: "4D / 3N • Sacred Jain Tirth & Girnar",
    image: "https://images.unsplash.com/photo-1699951794769-3999ca3e6f88?auto=format&fit=crop&w=800&q=80",
  },
];
`;
  gujju = gujju.replace('interface GujjuModuleSectionsProps {', fallbacksSnippet + '\ninterface GujjuModuleSectionsProps {');
}

// Update Singapore and Bali calculation in tours
gujju = gujju.replace(
  /const singaporeSpotlights = sqlTours[\s\S]*?\.map\(mapTourCard\);/,
  `const queriedSingapore = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("singapore") || (t.Country || "").toLowerCase().includes("singapore") || (t.Title || "").toLowerCase().includes("singapore"))
      .slice(0, 6)
      .map(mapTourCard);
    const singaporeSpotlights = queriedSingapore.length > 0 ? queriedSingapore : FALLBACK_SINGAPORE_ACTIVITIES;`
);

gujju = gujju.replace(
  /const baliSpotlights = sqlTours[\s\S]*?\.map\(mapTourCard\);/,
  `const queriedBali = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("bali") || (t.Country || "").toLowerCase().includes("indonesia") || (t.Title || "").toLowerCase().includes("bali") || (t.Title || "").toLowerCase().includes("nusa penida") || (t.Title || "").toLowerCase().includes("ubud") || (t.Title || "").toLowerCase().includes("batur"))
      .slice(0, 6)
      .map(mapTourCard);
    const baliSpotlights = queriedBali.length > 0 ? queriedBali : FALLBACK_BALI_ACTIVITIES;`
);

// Update Spiritual Escapes in packages
gujju = gujju.replace(
  /const spiritualEscapes = \(spiritualPackages\.length > 0 \? spiritualPackages : sqlPackages\)\.slice\(0, 6\)\.map\(mapPackageEscape\);/,
  `const spiritualEscapes = spiritualPackages.length > 0 ? spiritualPackages.slice(0, 6).map(mapPackageEscape) : FALLBACK_SPIRITUAL_PACKAGES;`
);

// Update cruiseItems calculation to prevent duplicate duration badges
gujju = gujju.replace(
  /const cruiseItems = sqlCruises\.slice\(0, 6\)\.map\(\(c\) => \(\{[\s\S]*?\}\)\);/,
  `const cruiseItems = sqlCruises.slice(0, 6).map((c) => {
      const nightsStr = (c.DurationNights ?? c.durationNights) === 0 ? "Day Cruise" : \`\${c.DurationNights ?? c.durationNights ?? 4} Nights\`;
      const rawBadge = (c.Badge || c.badge || "").trim();
      const isDuplicateBadge = !rawBadge ||
        rawBadge.toLowerCase().includes("night") ||
        rawBadge.toLowerCase().includes("day cruise") ||
        rawBadge.toLowerCase() === nightsStr.toLowerCase();
      return {
        id: c.Id || c.id,
        title: c.Title || c.title,
        subtitle: c.Subtitle || c.subtitle || c.CruiseLine || "Ocean Cruise",
        nights: nightsStr,
        price: formatPrice(Number(c.Price ?? c.price ?? 0), c.Currency || "INR"),
        badge: isDuplicateBadge ? null : rawBadge,
        rating: c.Rating || c.rating || 4.9,
        image: c.Images?.[0] || c.images?.[0] || "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80",
      };
    });`
);

// Update cruise card JSX to render badge only when not null
gujju = gujju.replace(
  /<span className="absolute top-3 right-3 rounded-full bg-amber-500 px-2\.5 py-1 text-\[10px\] font-bold text-white">\s*\{cr\.badge\}\s*<\/span>/,
  `{cr.badge && (
                    <span className="absolute top-3 right-3 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-white">
                      {cr.badge}
                    </span>
                  )}`
);

// Format ratings to 1 decimal place everywhere in GujjuModuleSections.tsx
gujju = gujju.replace(/★ \{stay\.rating\}/g, "★ {formatRating(stay.rating)}");
gujju = gujju.replace(/★ \{tour\.rating\}/g, "★ {formatRating(tour.rating)}");
gujju = gujju.replace(/★ \{rest\.rating\}/g, "★ {formatRating(rest.rating)}");
gujju = gujju.replace(/★ \{cr\.rating\}/g, "★ {formatRating(cr.rating)}");

fs.writeFileSync("travel-app/components/home/GujjuModuleSections.tsx", gujju, "utf-8");
console.log("Updated GujjuModuleSections.tsx with full Step 3 data corrections!");

