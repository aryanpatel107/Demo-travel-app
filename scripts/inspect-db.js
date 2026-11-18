const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');

function inspectModule(entityName, labelField = 'Title') {
  const regex = new RegExp(`new\\s+${entityName}\\s*\\{[^;]*?\\n\\s*\\}`, 'g');
  const matches = content.match(regex) || [];
  console.log(`\n=== ${entityName} (${matches.length} items) ===`);
  matches.forEach(m => {
    const id = (m.match(/Id\s*=\s*"([^"]+)"/) || [])[1];
    const label = (m.match(new RegExp(`(?:${labelField}|Title|Name|FlightNumber)\\s*=\\s*"([^"]+)"`)) || [])[1];
    const urls = m.match(/https:\/\/images\.unsplash\.com\/[^\s",]+/g) || [];
    console.log(`${id} | ${label} | total urls: ${urls.length} | first: ${urls[0] || 'NONE'}`);
  });
}

inspectModule('VisaService', 'Country');
inspectModule('Tour');
inspectModule('Cruise');
inspectModule('TransferService');
inspectModule('BuildPackageItem');
inspectModule('RestaurantItem');
inspectModule('FlightOffer');
inspectModule('HolidayPackage');
inspectModule('CarRental');
inspectModule('Hotel');
