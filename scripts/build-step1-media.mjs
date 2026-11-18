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
console.log(`Loaded ${masterPool.length} master photo IDs.`);

// Helper to download image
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

// Download queue
async function runDownloadQueue(tasks, concurrency = 15) {
  let index = 0;
  let completed = 0;
  console.log(`Starting download of ${tasks.length} images (concurrency ${concurrency})...`);
  
  async function worker() {
    while (index < tasks.length) {
      const current = tasks[index++];
      await downloadImage(current.url, current.dest);
      completed++;
      if (completed % 50 === 0 || completed === tasks.length) {
        process.stdout.write(`Downloaded ${completed}/${tasks.length} images...\r`);
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
  console.log(`\nFinished downloading all ${tasks.length} images.`);
}

console.log('Step 1 media build initialized successfully.');
