const fs = require('fs');
const path = require('path');

// 1) Read the existing detailedModuleData.ts to preserve imports and existing structure
const detailedPath = path.resolve(__dirname, '../data/detailedModuleData.ts');
let detailedSrc = fs.readFileSync(detailedPath, 'utf8');

console.log('detailedModuleData.ts original size:', detailedSrc.length);

