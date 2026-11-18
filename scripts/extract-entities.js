const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');

const modules = [
  { name: 'visas', entity: 'VisaService', label: 'Title' },
  { name: 'tours', entity: 'Tour', label: 'Title' },
  { name: 'cruises', entity: 'Cruise', label: 'Title' },
  { name: 'transfers', entity: 'TransferService', label: 'Title' },
  { name: 'build-packages', entity: 'BuildPackageItem', label: 'Title' },
  { name: 'restaurants', entity: 'RestaurantItem', label: 'Name' },
  { name: 'flights', entity: 'FlightOffer', label: 'FlightNumber' },
  { name: 'packages', entity: 'HolidayPackage', label: 'Title' },
  { name: 'car-rentals', entity: 'CarRental', label: 'Name' },
  { name: 'hotels', entity: 'Hotel', label: 'Name' }
];

const allData = {};

for (const m of modules) {
  const reg = new RegExp(`new\\s+${m.entity}\\s*\\{[^;]*?\\n\\s*\\}`, 'g');
  const matches = content.match(reg) || [];
  allData[m.name] = matches.map(block => {
    const id = (block.match(/Id\s*=\s*"([^"]+)"/) || [])[1];
    const title = (block.match(new RegExp(`(?:${m.label}|Title|Name|FlightNumber)\\s*=\\s*"([^"]+)"`)) || [])[1];
    const urls = block.match(/https:\/\/images\.unsplash\.com\/[^\s",]+/g) || [];
    return { id, title, urls };
  });
  console.log(`${m.name}: ${matches.length} items`);
}

fs.writeFileSync('travel-app/scripts/extracted-items.json', JSON.stringify(allData, null, 2));

