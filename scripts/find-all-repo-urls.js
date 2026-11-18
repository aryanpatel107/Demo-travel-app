const fs = require('fs');
const path = require('path');

const found = new Map();

function scanDir(dir) {
  if (dir.includes('node_modules') || dir.includes('.git') || dir.includes('.next') || dir.includes('bin') || dir.includes('obj')) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      scanDir(full);
    } else if (/\.(tsx?|jsx?|cs|json|md)$/.test(ent.name)) {
      try {
        const text = fs.readFileSync(full, 'utf-8');
        const matches = text.match(/https:\/\/images\.unsplash\.com\/photo-[0-9]+-[0-9a-f]+/g) || [];
        matches.forEach(m => {
          if (!found.has(m)) found.set(m, []);
          found.get(m).push(full);
        });
      } catch (e) {}
    }
  }
}

scanDir('travel-app');
console.log('Total unique Unsplash photo base URLs found in repo:', found.size);

const sorted = Array.from(found.keys());
fs.writeFileSync('travel-app/scripts/existing-unsplash-urls.json', JSON.stringify(sorted, null, 2));
console.log('Saved to travel-app/scripts/existing-unsplash-urls.json');

