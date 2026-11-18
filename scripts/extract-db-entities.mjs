import fs from 'fs';

const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf8');
const regex = /new\s+(Hotel|Tour|HolidayPackage|TransferService|VisaService|RestaurantItem|FlightOffer|Cruise|BuildPackageItem|CarRental)\s*\{([^;]*?)\n\s*\}/g;
let match;
const modules = {};

while ((match = regex.exec(content)) !== null) {
  const entity = match[1];
  const block = match[2];
  const idM = block.match(/Id\s*=\s*"([^"]+)"/);
  const titleM = block.match(/(?:Title|Name|FlightNumber)\s*=\s*"([^"]+)"/);
  if (!idM) continue;
  const id = idM[1];
  const title = titleM ? titleM[1] : id;
  if (!modules[entity]) modules[entity] = [];
  modules[entity].push({ id, title });
}

for (const [k, v] of Object.entries(modules)) {
  console.log(k, v.length);
}
fs.writeFileSync('travel-app/scripts/all-db-entities.json', JSON.stringify(modules, null, 2));

