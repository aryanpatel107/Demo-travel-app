const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.resolve(__dirname, '../components/home/GujjuModuleSections.tsx'), 'utf8');
const links = content.match(/href=["`{][^"`}]+["`}]/g) || [];
const set = new Set(links);
console.log('Unique hrefs in GujjuModuleSections.tsx:');
set.forEach(l => console.log('  ', l));

