const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../data/moduleDemoData.ts');
const content = fs.readFileSync(filePath, 'utf8');

// Match each object in MODULE_DEMO_ITEMS
const items = [];
const regex = /{\s*id:\s*"([^"]+)",\s*moduleCode:\s*"([^"]+)",\s*brandKey:\s*"([^"]+)"/g;
let match;
while ((match = regex.exec(content)) !== null) {
    items.push({ id: match[1], moduleCode: match[2], brandKey: match[3] });
}

console.log('Total items found:', items.length);
const summary = {};
items.forEach(it => {
    const key = `${it.moduleCode} [${it.brandKey}]`;
    summary[key] = (summary[key] || 0) + 1;
});
console.table(summary);

