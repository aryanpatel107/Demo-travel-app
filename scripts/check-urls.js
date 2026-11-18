const https = require('https');

async function checkUrl(url) {
  return new Promise((resolve) => {
    const testUrl = url.includes('?') ? url : `${url}?auto=format&fit=crop&w=800&q=80`;
    try {
      const u = new URL(testUrl);
      const req = https.request({
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'HEAD',
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        timeout: 6000
      }, (res) => {
        resolve({ url, status: res.statusCode, contentType: res.headers['content-type'] });
      });
      req.on('error', (e) => resolve({ url, status: 0, error: e.message }));
      req.on('timeout', () => { req.destroy(); resolve({ url, status: 0, error: 'TIMEOUT' }); });
      req.end();
    } catch (err) {
      resolve({ url, status: 0, error: err.message });
    }
  });
}

const urls = process.argv.slice(2);
(async () => {
  for (const u of urls) {
    const res = await checkUrl(u);
    console.log(`${res.status} | ${res.contentType || res.error} | ${u}`);
  }
})();

