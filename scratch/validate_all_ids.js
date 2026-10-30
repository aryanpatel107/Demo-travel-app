const fs = require('fs');
const path = require('path');

const detailedPath = path.resolve(__dirname, '../data/detailedModuleData.ts');
const detailedContent = fs.readFileSync(detailedPath, 'utf8');

const demoPath = path.resolve(__dirname, '../data/moduleDemoData.ts');
const demoContent = fs.readFileSync(demoPath, 'utf8');

const gujjuPath = path.resolve(__dirname, '../components/home/GujjuModuleSections.tsx');
const gujjuContent = fs.readFileSync(gujjuPath, 'utf8');

// Extract all IDs from detailedModuleData
const detailedIds = new Set();
const idRegex = /"Id":\s*"([^"]+)"/g;
let m;
while ((m = idRegex.exec(detailedContent)) !== null) {
    detailedIds.add(m[1]);
}

console.log('Detailed IDs count:', detailedIds.size);

// Extract IDs from moduleDemoData
const demoRegex = /id:\s*"([^"]+)",\s*moduleCode:\s*"([^"]+)"/g;
const missingFromDetailed = [];
while ((m = demoRegex.exec(demoContent)) !== null) {
    const id = m[1];
    const mod = m[2];
    if (mod !== 'FLIGHT' && !detailedIds.has(id)) {
        missingFromDetailed.push({ id, mod });
    }
}

console.log('Missing from detailed (from moduleDemoData):', missingFromDetailed);

// Extract IDs from GujjuModuleSections router.push calls
const pushRegex = /router\.push\(`?\/(hotels|tours|packages|transfers|visas|restaurants)\/([^`")\s]+)`?\)/g;
const missingPushes = [];
while ((m = pushRegex.exec(gujjuContent)) !== null) {
    const mod = m[1];
    const id = m[2];
    if (!id.startsWith('$') && !detailedIds.has(id)) {
        missingPushes.push({ id, mod });
    }
}
console.log('Missing from detailed (from GujjuModuleSections hardcoded pushes):', missingPushes);

