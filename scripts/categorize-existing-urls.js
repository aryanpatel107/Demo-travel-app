const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');

const regex = /new\s+(Hotel|Tour|HolidayPackage|TransferService|VisaService|RestaurantItem|FlightOffer|Cruise|BuildPackageItem|CarRental)\s*\{([^;]*?)\n\s*\}/g;
let match;
const urlUsage = new Map();

while ((match = regex.exec(content)) !== null) {
  const entity = match[1];
  const block = match[2];
  const id = (block.match(/Id\s*=\s*"([^"]+)"/) || [])[1];
  const title = (block.match(/(?:Title|Name|FlightNumber)\s*=\s*"([^"]+)"/) || [])[1];
  const urls = block.match(/https:\/\/images\.unsplash\.com\/photo-[0-9]+-[0-9a-f]+/g) || [];
  urls.forEach(u => {
    if (!urlUsage.has(u)) urlUsage.set(u, []);
    urlUsage.get(u).push({ entity, id, title });
  });
}

console.log('Total unique Unsplash photo IDs found:', urlUsage.size);

const list = [];
for (const [url, usages] of urlUsage.entries()) {
  list.push({ url, count: usages.length, sample: usages[0] });
}

list.sort((a, b) => b.count - a.count);
console.log('\nTop reused URLs:');
list.filter(x => x.count > 1).forEach(x => {
  console.log(`${x.count}x: ${x.url} (Used in: ${x.sample.entity} "${x.sample.title}")`);
});

console.log('\nSingle-use URLs:', list.filter(x => x.count === 1).length);

