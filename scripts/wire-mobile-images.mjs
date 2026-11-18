import fs from "fs";

let content = fs.readFileSync("travel-app/mobile/components/brand/GujjuModuleSections.tsx", "utf-8");

if (!content.includes("getSafeImageUri")) {
  content = content.replace(
    'import { buildMobileDetailHref } from "@/lib/navigation";',
    'import { buildMobileDetailHref } from "@/lib/navigation";\nimport { getSafeImageUri } from "@/lib/images";'
  );
}

content = content.replace(/uri: stay\.image/g, 'uri: getSafeImageUri(stay.image, "HOTEL")');
content = content.replace(/uri: item\.image/g, 'uri: getSafeImageUri(item.image, "HOTEL")');
content = content.replace(/uri: tour\.image/g, 'uri: getSafeImageUri(tour.image, "TOUR")');
content = content.replace(/uri: spot\.image/g, 'uri: getSafeImageUri(spot.image, "TOUR")');
content = content.replace(/uri: pkg\.image/g, 'uri: getSafeImageUri(pkg.image, "PACKAGE")');
content = content.replace(/uri: sp\.image/g, 'uri: getSafeImageUri(sp.image, "PACKAGE")');
content = content.replace(/uri: rt\.image/g, 'uri: getSafeImageUri(rt.image, "FLIGHT")');
content = content.replace(/uri: trf\.image/g, 'uri: getSafeImageUri(trf.image, "TRANSFER")');
content = content.replace(/uri: visa\.image/g, 'uri: getSafeImageUri(visa.image, "VISA")');
content = content.replace(/uri: rest\.image/g, 'uri: getSafeImageUri(rest.image, "RESTAURANT")');
content = content.replace(/uri: combo\.image/g, 'uri: getSafeImageUri(combo.image, "BUILDPACKAGE")');
content = content.replace(/uri: cr\.image/g, 'uri: getSafeImageUri(cr.image, "CRUISE")');

fs.writeFileSync("travel-app/mobile/components/brand/GujjuModuleSections.tsx", content, "utf-8");
console.log("Updated mobile GujjuModuleSections.tsx");

