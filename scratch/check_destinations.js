const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.resolve(__dirname, '../data/destinations.ts'), 'utf8');
const wDests = content.match(/brand:\s*["']wanderly["']/g) || [];
const tpDests = content.match(/brand:\s*["']travelpro["']/g) || [];
console.log('wanderly destinations:', wDests.length);
console.log('travelpro destinations:', tpDests.length);

