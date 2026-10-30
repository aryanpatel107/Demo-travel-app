const fs = require('fs');
const page = fs.readFileSync('travel-app/app/page.tsx', 'utf8');
const links = page.match(/href=["`{][^"`}]+["`}]/g) || [];
const set = new Set(links);
console.log('Unique hrefs in app/page.tsx:');
set.forEach(l => console.log('  ', l));

