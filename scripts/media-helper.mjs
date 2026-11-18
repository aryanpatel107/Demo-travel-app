import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mediaDir = path.join(rootDir, 'data', 'media');
const publicImagesDir = path.join(rootDir, 'public', 'images');
const registryDir = path.join(rootDir, 'data', 'image-registry');

if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });
if (!fs.existsSync(publicImagesDir)) fs.mkdirSync(publicImagesDir, { recursive: true });

// Load photo pool
const masterPool = JSON.parse(fs.readFileSync(path.join(rootDir, 'scripts', 'master-photo-pool.json'), 'utf8'));

// Helper for Unsplash URL
function unsplash(photoId) {
  const cleanId = photoId.replace('photo-', '').split('?')[0];
  return `https://images.unsplash.com/photo-${cleanId}?auto=format&fit=crop&w=800&q=75`;
}

// Download function with retries and concurrency
async function downloadImage(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000) {
    return true; // Already exists
  }
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'TravelPlatformApp/1.0 (contact@travelapp.example.com)' },
        redirect: 'follow'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (buffer.length > 500) {
        fs.writeFileSync(destPath, buffer);
        return true;
      }
    } catch (err) {
      if (attempt === 2) {
        console.error(`Failed to download ${url} -> ${destPath}: ${err.message}`);
      }
      await new Promise(r => setTimeout(r, 200));
    }
  }
  return false;
}

export {
  rootDir,
  mediaDir,
  publicImagesDir,
  registryDir,
  masterPool,
  unsplash,
  downloadImage
};
