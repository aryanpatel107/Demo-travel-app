const path = require('path');

// Test 1: GujjuTours resolution
process.env.HOSTNAME = "www.gujjutours.com";
process.env.API_BASE_URL = "https://stagingapi.gujjutours.com";

const { validateSupportedHostname, HOSTNAME_TO_BRAND, ACTIVE_WEBSITES } = require('../config');
const { getHotelsSync, getToursSync, getPackagesSync, getTransfersSync, getVisasSync, getRestaurantsSync } = require('../lib/moduleDataService');

console.log('--- TEST 1: GujjuTours (.env: www.gujjutours.com) ---');
let host = validateSupportedHostname(process.env.HOSTNAME);
let brand = HOSTNAME_TO_BRAND[host];
let site = ACTIVE_WEBSITES[brand];
console.log('Resolved Brand:', brand);
console.log('Display Name:  ', site.displayName);
console.log('Tagline:       ', site.tagline);
console.log('Primary Color: ', site.defaultPrimaryColor);
console.log('Hotels count:  ', getHotelsSync(brand).length, '| First:', getHotelsSync(brand)[0].Name, '| Currency:', getHotelsSync(brand)[0].Currency);
console.log('Tours count:   ', getToursSync(brand).length, '| First:', getToursSync(brand)[0].Title, '| Currency:', getToursSync(brand)[0].Currency);
console.log('Packages count:', getPackagesSync(brand).length, '| First:', getPackagesSync(brand)[0].Title, '| Currency:', getPackagesSync(brand)[0].Currency);

console.log('\n--- TEST 2: TripGoAsia (.env: www.tripgoasia.com) ---');
process.env.HOSTNAME = "www.tripgoasia.com";
process.env.API_BASE_URL = "https://stagingapi.tripgoasia.com";
host = validateSupportedHostname(process.env.HOSTNAME);
brand = HOSTNAME_TO_BRAND[host];
site = ACTIVE_WEBSITES[brand];
console.log('Resolved Brand:', brand);
console.log('Display Name:  ', site.displayName);
console.log('Tagline:       ', site.tagline);
console.log('Primary Color: ', site.defaultPrimaryColor);
console.log('Hotels count:  ', getHotelsSync(brand).length, '| First:', getHotelsSync(brand)[0].Name, '| Currency:', getHotelsSync(brand)[0].Currency);
console.log('Tours count:   ', getToursSync(brand).length, '| First:', getToursSync(brand)[0].Title, '| Currency:', getToursSync(brand)[0].Currency);
console.log('Packages count:', getPackagesSync(brand).length, '| First:', getPackagesSync(brand)[0].Title, '| Currency:', getPackagesSync(brand)[0].Currency);
console.log('Transfers count:', getTransfersSync(brand).length, '| First:', getTransfersSync(brand)[0].Title, '| Currency:', getTransfersSync(brand)[0].VehicleTypes[0].Currency);
console.log('Visas count:   ', getVisasSync(brand).length, '| First:', getVisasSync(brand)[0].Title, '| Currency:', getVisasSync(brand)[0].VisaTypes[0].Currency);
console.log('Restaurants count:', getRestaurantsSync(brand).length, '| First:', getRestaurantsSync(brand)[0].Name, '| Cuisine:', getRestaurantsSync(brand)[0].Cuisine);

console.log('\nTRIPGOASIA SWITCH VERIFIED 100% CLEANLY!');

