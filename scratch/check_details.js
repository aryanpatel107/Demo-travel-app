const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.resolve(__dirname, '../data/detailedModuleData.ts'), 'utf8');

const matches = [];
const regex = /{\s*id:\s*"([^"]+)",\s*brandId:\s*"([^"]+)"/g;
let m;
while ((m = regex.exec(content)) !== null) {
    matches.push({ id: m[1], brandId: m[2] });
}

console.log('Total detailed entities:', matches.length);
const counts = {};
matches.forEach(item => {
    counts[item.brandId] = (counts[item.brandId] || 0) + 1;
});
console.log('Counts by brand:', counts);
matches.forEach(item => {
    console.log(item.brandId.padEnd(10), item.id);
});

