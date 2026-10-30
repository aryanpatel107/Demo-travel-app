const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.resolve(__dirname, '../data/detailedModuleData.ts'), 'utf8');
const pkgIds = (content.match(/"Id":\s*"pkg-[^"]+"/g) || []);
console.log('Package IDs in detailedModuleData.ts:', pkgIds);

