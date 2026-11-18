const fs = require('fs');
const content = fs.readFileSync('travel-app/scripts/IMAGE_VERIFICATION.md', 'utf-8');
const lines = content.split('\n').filter(l => l.startsWith('| **'));

const items = [];
lines.forEach(l => {
  const parts = l.split('|').map(s => s.trim());
  // | **Module** | `id` | Title | [View Image](url) | Status |
  const mod = parts[1].replace(/\*\*/g, '');
  const id = parts[2].replace(/`/g, '');
  const title = parts[3];
  const urlM = parts[4].match(/\((https:\/\/images\.unsplash\.com\/[^\)]+)\)/);
  if (urlM) {
    items.push({ mod, id, title, url: urlM[1] });
  }
});

console.log('Total items parsed:', items.length);
const urlMap = new Map();
items.forEach(it => {
  if (!urlMap.has(it.url)) urlMap.set(it.url, []);
  urlMap.get(it.url).push(it);
});

console.log('Unique URLs:', urlMap.size);
const dups = Array.from(urlMap.entries()).filter(([u, list]) => list.length > 1);
console.log('Duplicates among primary images:', dups.length);
dups.forEach(([u, list]) => {
  console.log(`\n${list.length}x: ${u}`);
  list.forEach(i => console.log(`  - [${i.mod}] ${i.id}: "${i.title}"`));
});

