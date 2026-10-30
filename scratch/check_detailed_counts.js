const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/detailedModuleData.ts');
const content = fs.readFileSync(filePath, 'utf8');

function checkArray(name) {
    const start = content.indexOf(`export const ${name}`);
    if (start === -1) return;
    const end = content.indexOf('];', start);
    const chunk = content.slice(start, end);
    const wMatches = (chunk.match(/"BrandId":\s*"wanderly"/g) || []).length;
    const tpMatches = (chunk.match(/"BrandId":\s*"travelpro"/g) || []).length;
    console.log(`${name.padEnd(25)} wanderly: ${wMatches} | travelpro: ${tpMatches}`);
}

checkArray('DETAILED_HOTELS');
checkArray('DETAILED_TOURS');
checkArray('DETAILED_PACKAGES');
checkArray('DETAILED_TRANSFERS');
checkArray('DETAILED_VISAS');
checkArray('DETAILED_RESTAURANTS');

