const fs = require('fs');
const path = require('path');

const dbPath = 'travel-app/TravelApp.Api/Data/DbInitializer.cs';
let content = fs.readFileSync(dbPath, 'utf-8');

// Load all 10 registries
const dir = 'travel-app/data/images';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const itemsById = new Map();

files.forEach(f => {
  const list = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'));
  list.forEach(it => {
    itemsById.set(it.itemId, it);
  });
});

console.log(`Loaded ${itemsById.size} registry items.`);

// Update each entity in DbInitializer.cs
let updatedCount = 0;

for (const [id, it] of itemsById.entries()) {
  // Find block containing Id = "id"
  const idRegex = new RegExp(`(new\\s+\\w+\\s*\\{[^;]*?Id\\s*=\\s*"${id}"[^;]*?\\n\\s*\\})`, 'g');
  const match = idRegex.exec(content);
  if (!match) {
    console.warn(`Entity with Id "${id}" not found in DbInitializer.cs!`);
    continue;
  }

  const oldBlock = match[1];
  let newBlock = oldBlock;

  // 1. If it has HeroImage = "..."
  if (/HeroImage\s*=\s*"[^"]*"/.test(newBlock)) {
    newBlock = newBlock.replace(/HeroImage\s*=\s*"[^"]*"/, `HeroImage = "${it.image}"`);
  }

  // 2. If it has AirlineLogo = "..."
  if (/AirlineLogo\s*=\s*"[^"]*"/.test(newBlock)) {
    newBlock = newBlock.replace(/AirlineLogo\s*=\s*"[^"]*"/, `AirlineLogo = "${it.image}"`);
  }

  // 3. If it has Images = new List<string> { ... }
  if (/Images\s*=\s*new\s+List<string>\s*\{[^}]*\}/.test(newBlock)) {
    const imagesList = [it.image, ...(it.gallery || [])].map(url => `"${url}"`).join(', ');
    newBlock = newBlock.replace(
      /Images\s*=\s*new\s+List<string>\s*\{[^}]*\}/,
      `Images = new List<string> { ${imagesList} }`
    );
  }

  if (newBlock !== oldBlock) {
    content = content.replace(oldBlock, newBlock);
    updatedCount++;
  }
}

console.log(`Updated ${updatedCount} entities in DbInitializer.cs`);
fs.writeFileSync(dbPath, content, 'utf-8');
console.log('DbInitializer.cs saved successfully!');

