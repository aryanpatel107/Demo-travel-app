import fs from "fs";

const pages = [
  "hotels",
  "tours",
  "packages",
  "transfers",
  "visas",
  "restaurants",
  "cruises",
  "car-rental"
];

for (const p of pages) {
  const filePath = `travel-app/app/${p}/[slug]/page.tsx`;
  if (fs.existsSync(filePath)) {
    const code = fs.readFileSync(filePath, "utf-8");
    const lines = code.split("\n");
    console.log(`\n=================== ${p.toUpperCase()} (${lines.length} lines) ===================`);
    lines.forEach((l, i) => {
      if (
        l.includes("<h1") ||
        l.includes("<h2") ||
        l.includes("Gallery") ||
        l.includes("Specs") ||
        l.includes("Amenities") ||
        l.includes("Itinerary") ||
        l.includes("Reviews") ||
        l.includes("sticky") ||
        l.includes("booking-card") ||
        l.includes("Quick Info")
      ) {
        if (l.trim().length < 120) {
          console.log(`  L${i+1}: ${l.trim()}`);
        }
      }
    });
  }
}

