import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const dbPath = path.join(rootDir, 'TravelApp.Api', 'Data', 'DbInitializer.cs');
let lines = fs.readFileSync(dbPath, 'utf-8').split('\n');

// Load all 10 module registries
const dir = path.join(rootDir, 'data', 'images');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const itemsMap = new Map();

for (const f of files) {
  const list = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'));
  for (const it of list) {
    itemsMap.set(it.itemId, it);
  }
}

console.log(`Loaded ${itemsMap.size} items from 10 module JSON files.`);

let updated = 0;

for (const [id, item] of itemsMap.entries()) {
  let foundLine = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(`Id = "${id}"`)) {
      foundLine = i;
      break;
    }
  }

  if (foundLine === -1) {
    console.warn(`Item ID "${id}" NOT found in DbInitializer.cs!`);
    continue;
  }

  // Search within 50 lines after foundLine
  const maxLine = Math.min(lines.length, foundLine + 50);
  let handled = false;

  for (let j = foundLine; j < maxLine; j++) {
    // 1. HeroImage
    if (/HeroImage\s*=\s*"[^"]*"/.test(lines[j])) {
      lines[j] = lines[j].replace(/HeroImage\s*=\s*"[^"]*"/, `HeroImage = "${item.image}"`);
      handled = true;
      updated++;
      break;
    }

    // 2. AirlineLogo
    if (/AirlineLogo\s*=\s*"[^"]*"/.test(lines[j])) {
      lines[j] = lines[j].replace(/AirlineLogo\s*=\s*"[^"]*"/, `AirlineLogo = "${item.image}"`);
      handled = true;
      updated++;
      break;
    }

    // 3. Images = new List<string> { ... } (single-line or start of multi-line)
    if (lines[j].includes('Images = new List<string>')) {
      const indent = lines[j].match(/^\s*/)[0];
      const g = item.gallery || [];
      const imgList = [item.image, ...g].map(u => `"${u}"`).join(', ');

      if (lines[j].includes('{') && lines[j].includes('}')) {
        // Single-line
        lines[j] = `${indent}Images = new List<string> { ${imgList} },`;
        handled = true;
        updated++;
        break;
      } else {
        // Multi-line block: find the closing '}'
        let k = j;
        while (k < lines.length && !lines[k].includes('}')) {
          k++;
        }
        // Replace lines[j] to lines[k] with single line
        lines.splice(j, k - j + 1, `${indent}Images = new List<string> { ${imgList} },`);
        handled = true;
        updated++;
        break;
      }
    }
  }

  if (!handled) {
    console.warn(`Item ID "${id}" had no recognized image property within 25 lines!`);
  }
}

console.log(`Total entities successfully updated in DbInitializer.cs: ${updated}`);
fs.writeFileSync(dbPath, lines.join('\n'), 'utf-8');
console.log('DbInitializer.cs successfully written!');
