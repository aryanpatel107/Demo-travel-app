/**
 * Comprehensive Image Catalog Builder & Verifier
 */
import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'data', 'images');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

export function u(id, w = 1200) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
}

export async function checkUrlsInBatches(urls, concurrency = 20) {
  const results = [];
  const uniqueUrls = [...new Set(urls)];
  console.log(`Checking ${uniqueUrls.length} unique URLs with concurrency ${concurrency}...`);

  for (let i = 0; i < uniqueUrls.length; i += concurrency) {
    const chunk = uniqueUrls.slice(i, i + concurrency);
    const chunkResults = await Promise.all(chunk.map(url => {
      return new Promise((resolve) => {
        try {
          const uObj = new URL(url);
          const req = https.request({
            hostname: uObj.hostname,
            path: uObj.pathname + (uObj.search || '?auto=format&fit=crop&w=400&q=50'),
            method: 'HEAD',
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
            timeout: 6000
          }, res => {
            const ct = res.headers['content-type'] || '';
            const ok = res.statusCode === 200 && (ct.startsWith('image/') || ct.includes('octet-stream'));
            resolve({ url, status: res.statusCode, contentType: ct, ok });
          });
          req.on('error', err => resolve({ url, status: 0, ok: false, error: err.message }));
          req.on('timeout', () => { req.destroy(); resolve({ url, status: 0, ok: false, error: 'TIMEOUT' }); });
          req.end();
        } catch (e) {
          resolve({ url, status: 0, ok: false, error: e.message });
        }
      });
    }));
    results.push(...chunkResults);
    process.stdout.write(`Verified ${results.length}/${uniqueUrls.length} URLs...\r`);
  }
  console.log(`\nCompleted check of ${results.length} URLs.`);
  const failed = results.filter(r => !r.ok);
  return { ok: failed.length === 0, failed, results };
}

