const fs = require('fs');
const path = require('path');

const detailed = require('../data/detailedModuleData');

console.log('Hotels:', detailed.DETAILED_HOTELS.length);
console.log('Tours:', detailed.DETAILED_TOURS.length);
console.log('Packages:', detailed.DETAILED_PACKAGES.length);
console.log('Transfers:', detailed.DETAILED_TRANSFERS.length);
console.log('Visas:', detailed.DETAILED_VISAS.length);
console.log('Restaurants:', detailed.DETAILED_RESTAURANTS.length);

