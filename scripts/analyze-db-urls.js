const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');
const urls = content.match(/https:\/\/images\.unsplash\.com\/[^\s"',]+/g) || [];
console.log('Total URLs found in DbInitializer:', urls.length);
const unique = new Set(urls);
console.log('Unique URLs:', unique.size);
const dupCounts = {};
for (const u of urls) dupCounts[u] = (dupCounts[u] || 0) + 1;
const dups = Object.entries(dupCounts).filter(([u, c]) => c > 1);
console.log('Duplicates count:', dups.length);
dups.slice(0, 10).forEach(([u, c]) => console.log(`${c}x: ${u}`));

