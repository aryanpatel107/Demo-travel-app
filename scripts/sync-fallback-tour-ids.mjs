import fs from "fs";

["travel-app/components/home/GujjuModuleSections.tsx", "travel-app/mobile/components/brand/GujjuModuleSections.tsx"].forEach((file) => {
  let content = fs.readFileSync(file, "utf-8");

  content = content.replace(/"act-singapore-sentosa-cable"/g, '"act-singapore-sentosa-cable-car"');
  content = content.replace(/"act-singapore-clarke-bumboat"/g, '"act-singapore-river-cruise"');
  content = content.replace(/"act-bali-nusa-penida-speedboat"/g, '"act-bali-nusa-penida"');
  content = content.replace(/"act-bali-mount-batur-jeep"/g, '"act-bali-mount-batur-trek"');
  content = content.replace(/"act-bali-tanah-lot-kecak"/g, '"act-bali-tanah-lot-sunset"');
  content = content.replace(/"act-bali-watersports-benoa"/g, '"act-bali-benoa-watersports"');
  content = content.replace(/"act-bali-handara-gate-temple"/g, '"act-bali-ulun-danu-temple"');

  fs.writeFileSync(file, content, "utf-8");
  console.log(`Updated IDs in ${file}`);
});

