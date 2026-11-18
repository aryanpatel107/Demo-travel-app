import fs from "fs";

// 1. GujjuModuleSections.tsx
let gujju = fs.readFileSync("travel-app/components/home/GujjuModuleSections.tsx", "utf-8");

if (!gujju.includes("handleImageError")) {
  gujju = gujju.replace(
    'import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";',
    'import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";\nimport { handleImageError, getModulePlaceholder } from "@/lib/images";'
  );
}

// Replace old hardcoded fallbacks
gujju = gujju.replace(
  /onError=\{\(e\) => \{ \(e\.currentTarget as HTMLImageElement\)\.src = [^}]+; \}\}/g,
  'onError={(e) => handleImageError(e, "TOUR")}'
);

// Add onError to stays
gujju = gujju.replace(
  /(<img\s+src=\{stay\.image\}\s+alt=\{stay\.title\}\s+className="[^"]*")/g,
  '$1\n                    onError={(e) => handleImageError(e, "HOTEL")}'
);

// Add onError to international holidays banner
gujju = gujju.replace(
  /(alt="International Holidays"\s+className="[^"]*")/g,
  '$1\n              onError={(e) => handleImageError(e, "PACKAGE")}'
);

// Add onError to domestic holidays banner
gujju = gujju.replace(
  /(alt="Domestic Holidays"\s+className="[^"]*")/g,
  '$1\n              onError={(e) => handleImageError(e, "PACKAGE")}'
);

// Add onError to city in hotels
gujju = gujju.replace(
  /(<img\s+src=\{city\.image\}\s+alt=\{city\.name\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "HOTEL")}'
);

// Add onError to v in hotels reels
gujju = gujju.replace(
  /(<img src=\{v\.image\} alt=\{v\.title\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "HOTEL")}'
);

// Add onError to tour categories
gujju = gujju.replace(
  /(<img\s+src=\{item\.image\}\s+alt=\{item\.title\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "TOUR")}'
);

// Add onError to tour card
gujju = gujju.replace(
  /(<img\s+src=\{tour\.image\}\s+alt=\{tour\.title\}\s+className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"\s*\/>)/g,
  '<img\n                    src={tour.image}\n                    alt={tour.title}\n                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"\n                    onError={(e) => handleImageError(e, "TOUR")}\n                  />'
);

// Add onError to spotlights in tours
gujju = gujju.replace(
  /(<img\s+src=\{spot\.image\}\s+alt=\{spot\.title\}\s+className="h-16 w-20 rounded-xl object-cover group-hover:scale-105 transition-transform shrink-0")/g,
  '$1\n                  onError={(e) => handleImageError(e, "TOUR")}'
);

// Add onError to grand escape banner
gujju = gujju.replace(
  /(alt="Dubai Grand Escape"\s+className="[^"]*")/g,
  '$1\n            onError={(e) => handleImageError(e, "PACKAGE")}'
);

// Add onError to esc, sp, vf in packages
gujju = gujju.replace(
  /(<img\s+src=\{esc\.image\}\s+alt=\{esc\.name\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "PACKAGE")}'
);
gujju = gujju.replace(
  /(<img\s+src=\{sp\.image\}\s+alt=\{sp\.name\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "PACKAGE")}'
);
gujju = gujju.replace(
  /(<img\s+src=\{vf\.image\}\s+alt=\{vf\.name\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "PACKAGE")}'
);

// Add onError to rt in flights
gujju = gujju.replace(
  /(<img src=\{rt\.image\} alt=\{rt\.to\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "FLIGHT")}'
);

// Add onError to trf in transfers
gujju = gujju.replace(
  /(<img src=\{trf\.image\} alt=\{trf\.name\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "TRANSFER")}'
);

// Add onError to visa in visas
gujju = gujju.replace(
  /(<img src=\{visa\.image\} alt=\{visa\.name\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "VISA")}'
);

// Add onError to rest in restaurants
gujju = gujju.replace(
  /(<img\s+src=\{rest\.image\}\s+alt=\{rest\.name\}\s+className="[^"]*")/g,
  '$1\n                  onError={(e) => handleImageError(e, "RESTAURANT")}'
);

// Add onError to combo in build package
gujju = gujju.replace(
  /(<img src=\{combo\.image\} alt=\{combo\.title\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "BUILDPACKAGE")}'
);

// Add onError to cr in cruises
gujju = gujju.replace(
  /(<img src=\{cr\.image\} alt=\{cr\.title\} className="[^"]*")/g,
  '$1 onError={(e) => handleImageError(e, "CRUISE")}'
);

fs.writeFileSync("travel-app/components/home/GujjuModuleSections.tsx", gujju, "utf-8");
console.log("Updated GujjuModuleSections.tsx");

// 2. TravelProModuleSections.tsx
let tp = fs.readFileSync("travel-app/components/home/TravelProModuleSections.tsx", "utf-8");
if (!tp.includes("handleImageError")) {
  tp = tp.replace(
    'import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";',
    'import { buildDetailHref, saveModuleScroll } from "@/lib/navigation";\nimport { handleImageError } from "@/lib/images";'
  );
}

tp = tp.replace(
  /(<img\s+src=\{activity\.image\}\s+alt=\{activity\.title\}\s+className="[^"]*")/g,
  '$1\n              onError={(e) => handleImageError(e, "TOUR")}'
);

tp = tp.replace(
  /(<img\s+src=\{vehicle\.image\}\s+alt=\{vehicle\.title\}\s+className="[^"]*")/g,
  '$1\n              onError={(e) => handleImageError(e, "CARRENTAL")}'
);

tp = tp.replace(
  /(<img\s+src=\{city\.image\}\s+alt=\{city\.name\}\s+className="[^"]*")/g,
  '$1\n                      onError={(e) => handleImageError(e, "HOTEL")}'
);

tp = tp.replace(
  /(<img\s+src=\{hotel\.image\}\s+alt=\{hotel\.title\}\s+className="[^"]*")/g,
  '$1\n                      onError={(e) => handleImageError(e, "HOTEL")}'
);

tp = tp.replace(
  /(<img\s+src=\{pkg\.image\}\s+alt=\{pkg\.title\}\s+className="[^"]*")/g,
  '$1\n                      onError={(e) => handleImageError(e, "PACKAGE")}'
);

fs.writeFileSync("travel-app/components/home/TravelProModuleSections.tsx", tp, "utf-8");
console.log("Updated TravelProModuleSections.tsx");

