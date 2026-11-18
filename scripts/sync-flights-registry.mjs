import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mediaItems = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'media', 'flights-media.json'), 'utf8'));

const flightItems = [];
const entityMap = new Map();
for (const m of mediaItems) {
  if (!entityMap.has(m.entityId)) entityMap.set(m.entityId, []);
  entityMap.get(m.entityId).push(m);
}

for (const [id, list] of entityMap.entries()) {
  const main = list.find(m => m.role === 'main');
  const gallery = list.sort((a, b) => a.sortOrder - b.sortOrder).map(m => m.url);
  flightItems.push({
    id,
    title: main?.subject || id,
    subject: main?.subject || id,
    image: main?.url || '',
    gallery: Array.from(new Set([main?.url, ...gallery])),
    alt: main?.alt || id
  });
}

fs.writeFileSync(path.join(rootDir, 'data', 'image-registry', 'flights.json'), JSON.stringify(flightItems, null, 2));
fs.writeFileSync(path.join(rootDir, 'data', 'images', 'flights.json'), JSON.stringify(flightItems, null, 2));
console.log(`Updated flights.json with ${flightItems.length} routes.`);
