import https from 'https';

export async function checkUrls(urls) {
  const results = [];
  const chunkSize = 20;
  for (let i = 0; i < urls.length; i += chunkSize) {
    const chunk = urls.slice(i, i + chunkSize);
    const chunkResults = await Promise.all(chunk.map(url => {
      return new Promise((resolve) => {
        const u = new URL(url);
        const req = https.request({
          hostname: u.hostname,
          path: u.pathname + (u.search || '?auto=format&fit=crop&w=400&q=50'),
          method: 'HEAD',
          headers: { 'User-Agent': 'Mozilla/5.0' },
          timeout: 6000
        }, res => {
          resolve({ url, status: res.statusCode, ok: res.statusCode === 200 });
        });
        req.on('error', err => resolve({ url, status: 0, ok: false, error: err.message }));
        req.on('timeout', () => { req.destroy(); resolve({ url, status: 0, ok: false, error: 'TIMEOUT' }); });
        req.end();
      });
    }));
    results.push(...chunkResults);
    process.stdout.write(`Checked ${results.length}/${urls.length} URLs...\r`);
  }
  console.log(`\nChecked total ${results.length} URLs.`);
  const failed = results.filter(r => !r.ok);
  if (failed.length > 0) {
    console.error(`FAILED (${failed.length}):`);
    failed.forEach(f => console.error(`  ${f.status}: ${f.url} (${f.error || ''})`));
  } else {
    console.log('ALL URLs RETURNED 200 OK!');
  }
  return { ok: failed.length === 0, failed, results };
}

// Quick test
if (process.argv[2] === 'run') {
  checkUrls([
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c',
    'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'
  ]);
}

