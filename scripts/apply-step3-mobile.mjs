import fs from "fs";

let mobile = fs.readFileSync("travel-app/mobile/components/brand/GujjuModuleSections.tsx", "utf-8");

// Ensure formatRating is imported
mobile = mobile.replace(
  'import { getSafeImageUri } from "@/lib/images";',
  'import { getSafeImageUri, formatRating } from "@/lib/images";'
);

if (!mobile.includes("FALLBACK_SINGAPORE_ACTIVITIES")) {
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
    id: "pack-kashi-ayodhya-prayagraj",
    title: "Varanasi & Ayodhya Ram Mandir Yatra",
    days: "5D / 4N",
    price: "₹18,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
    city: "Varanasi",
  },
  {
    id: "pack-haridwar-rishikesh",
    title: "Haridwar Ganga Aarti & Rishikesh Ashram Retreat",
    days: "4D / 3N",
    price: "₹14,200",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
    city: "Rishikesh",
  },
  {
    id: "pack-dwarka-somnath",
    title: "Dwarka Jagat Mandir & Somnath Jyotirlinga Darshan",
    days: "4D / 3N",
    price: "₹15,800",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80",
    city: "Dwarka",
  },
  {
    id: "pack-tirupati-balaji",
    title: "Tirupati Balaji VIP Sheegra Darshan Tour",
    days: "3D / 2N",
    price: "₹11,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
    city: "Tirupati",
  },
  {
    id: "pack-shirdi-shani-shingnapur",
    title: "Shirdi Sai Baba Samadhi & Shani Shingnapur",
    days: "3D / 2N",
    price: "₹9,800",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=800&q=80",
    city: "Shirdi",
  },
  {
    id: "pack-palitana-girnar",
    title: "Palitana Shatrunjaya Tirth & Girnar Jain Pilgrimage",
    days: "4D / 3N",
    price: "₹16,500",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1699951794769-3999ca3e6f88?auto=format&fit=crop&w=800&q=80",
    city: "Palitana",
  },
];
`;
  mobile = mobile.replace('interface GujjuModuleSectionsProps {', fallbacksSnippet + '\ninterface GujjuModuleSectionsProps {');
}

// Update Singapore and Bali in tours
mobile = mobile.replace(
  /const singaporeSpotlights = sqlTours[\s\S]*?\.map\(mapTourCard\);/,
  `const queriedSingapore = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("singapore") || (t.Country || "").toLowerCase().includes("singapore") || (t.Title || "").toLowerCase().includes("singapore"))
      .slice(0, 6)
      .map(mapTourCard);
    const singaporeSpotlights = queriedSingapore.length > 0 ? queriedSingapore : FALLBACK_SINGAPORE_ACTIVITIES;`
);

mobile = mobile.replace(
  /const baliSpotlights = sqlTours[\s\S]*?\.map\(mapTourCard\);/,
  `const queriedBali = sqlTours
      .filter((t) => (t.City || "").toLowerCase().includes("bali") || (t.Country || "").toLowerCase().includes("indonesia") || (t.Title || "").toLowerCase().includes("bali") || (t.Title || "").toLowerCase().includes("nusa penida") || (t.Title || "").toLowerCase().includes("ubud") || (t.Title || "").toLowerCase().includes("batur"))
      .slice(0, 6)
      .map(mapTourCard);
    const baliSpotlights = queriedBali.length > 0 ? queriedBali : FALLBACK_BALI_ACTIVITIES;`
);

// Update Spiritual Escapes in mobile
mobile = mobile.replace(
  /const spiritualPackages = sqlPackages\.filter\([\s\S]*?\)\.slice\(0, 6\)\.map\(\(p\) => \(\{[\s\S]*?\}\)\);/,
  `const queriedSpiritual = sqlPackages.filter((p) =>
      p.Destinations?.some((d) => /varanasi|ayodhya|haridwar|rishikesh|dwarka|somnath|tirupati|shirdi|palitana|vaishno/i.test(d)) ||
      /varanasi|ayodhya|haridwar|rishikesh|dwarka|somnath|tirupati|shirdi|palitana|vaishno|spiritual|pilgrimage|jyotirlinga|jain/i.test(p.Title)
    ).slice(0, 6).map((p) => ({
      id: p.Id,
      title: p.Title,
      days: \`\${p.DurationDays}D / \${p.DurationNights}N\`,
      price: formatPrice(Number(p.Price || 0), p.Currency || "INR"),
      rating: p.Rating || 4.9,
      image: p.Images?.[0] || "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
      city: p.Destinations?.[0] || "Pilgrimage",
    }));
    const spiritualPackages = queriedSpiritual.length > 0 ? queriedSpiritual : FALLBACK_SPIRITUAL_PACKAGES;`
);

// Format ratings in mobile
mobile = mobile.replace(/★ \{stay\.rating\}/g, "★ {formatRating(stay.rating)}");
mobile = mobile.replace(/★ \{tour\.rating\}/g, "★ {formatRating(tour.rating)}");
mobile = mobile.replace(/★ \{pkg\.rating\}/g, "★ {formatRating(pkg.rating)}");
mobile = mobile.replace(/★ \{sp\.rating\}/g, "★ {formatRating(sp.rating)}");
mobile = mobile.replace(/★ \{cr\.rating\}/g, "★ {formatRating(cr.rating)}");

fs.writeFileSync("travel-app/mobile/components/brand/GujjuModuleSections.tsx", mobile, "utf-8");
console.log("Updated mobile GujjuModuleSections.tsx with full Step 3 data corrections!");

