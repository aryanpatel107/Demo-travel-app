import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mediaDir = path.join(rootDir, 'data', 'media');
const registryDir = path.join(rootDir, 'data', 'image-registry');
const dataImagesDir = path.join(rootDir, 'data', 'images');

const moduleMap = {
  'tours.json': 'tours-media.json',
  'packages.json': 'packages-media.json',
  'hotels.json': 'hotels-media.json',
  'visas.json': 'visas-media.json',
  'restaurants.json': 'restaurants-media.json',
  'cruises.json': 'cruises-media.json',
  'build-packages.json': 'build-packages-media.json',
  'flights.json': 'flights-media.json'
};

for (const [regFile, mediaFile] of Object.entries(moduleMap)) {
  const regPath = path.join(registryDir, regFile);
  const mediaPath = path.join(mediaDir, mediaFile);
  if (!fs.existsSync(regPath) || !fs.existsSync(mediaPath)) continue;

  const regItems = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const mediaItems = JSON.parse(fs.readFileSync(mediaPath, 'utf8'));

  const mediaByEntity = new Map();
  for (const m of mediaItems) {
    if (!mediaByEntity.has(m.entityId)) mediaByEntity.set(m.entityId, []);
    mediaByEntity.get(m.entityId).push(m);
  }

  for (const item of regItems) {
    const list = mediaByEntity.get(item.id) || [];
    const main = list.find(m => m.role === 'main');
    const gallery = list.sort((a, b) => a.sortOrder - b.sortOrder).map(m => m.url);
    if (main) {
      item.image = main.url;
      item.gallery = Array.from(new Set([main.url, ...gallery]));
    }
  }

  fs.writeFileSync(regPath, JSON.stringify(regItems, null, 2));
  const dataImgPath = path.join(dataImagesDir, regFile);
  if (fs.existsSync(dataImagesDir)) {
    fs.writeFileSync(dataImgPath, JSON.stringify(regItems, null, 2));
  }
  console.log(`Updated ${regFile} with local paths (${regItems.length} items).`);
}
