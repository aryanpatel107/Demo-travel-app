const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.resolve(__dirname, '../components/home/GujjuModuleSections.tsx'), 'utf8');
const routerPushes = content.match(/router\.push\([^)]+\)/g) || [];
console.log('router.push calls:', routerPushes);

const onClicks = content.match(/onClick=\{[^}]+\}/g) || [];
console.log('onClick count:', onClicks.length);

