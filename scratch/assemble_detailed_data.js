const fs = require('fs');
const path = require('path');

const detailedPath = path.resolve(__dirname, '../data/detailedModuleData.ts');
const detailedContent = fs.readFileSync(detailedPath, 'utf8');

// Extract the header (interfaces) up to "export const DETAILED_HOTELS"
const hotelsIdx = detailedContent.indexOf('export const DETAILED_HOTELS');
const header = detailedContent.slice(0, hotelsIdx);

// Extract DETAILED_HOTELS block (from DETAILED_HOTELS up to DETAILED_TOURS)
const toursIdx = detailedContent.indexOf('export const DETAILED_TOURS');
const hotelsBlock = detailedContent.slice(hotelsIdx, toursIdx);

// Read JSON files
const tours = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'tours.json'), 'utf8'));
const packages = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'packages.json'), 'utf8'));
const transfers = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'transfers.json'), 'utf8'));
const visas = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'visas.json'), 'utf8'));
const restaurants = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'restaurants.json'), 'utf8'));

// Format as TypeScript exports
const newContent = `${header}${hotelsBlock}export const DETAILED_TOURS: TourDetail[] = ${JSON.stringify(tours, null, 2)};

export const DETAILED_PACKAGES: PackageDetail[] = ${JSON.stringify(packages, null, 2)};

export const DETAILED_TRANSFERS: TransferDetail[] = ${JSON.stringify(transfers, null, 2)};

export const DETAILED_VISAS: VisaDetail[] = ${JSON.stringify(visas, null, 2)};

export const DETAILED_RESTAURANTS: RestaurantDetail[] = ${JSON.stringify(restaurants, null, 2)};
`;

fs.writeFileSync(detailedPath, newContent, 'utf8');
console.log('Successfully updated travel-app/data/detailedModuleData.ts');

// Also sync to mobile/data/detailedModuleData.ts
const mobileDetailedPath = path.resolve(__dirname, '../mobile/data/detailedModuleData.ts');
fs.writeFileSync(mobileDetailedPath, newContent, 'utf8');
console.log('Successfully updated travel-app/mobile/data/detailedModuleData.ts');

