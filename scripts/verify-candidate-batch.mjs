import https from 'https';

export async function verifyIds(ids) {
  const verified = [];
  const chunkSize = 25;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    const results = await Promise.all(chunk.map(id => {
      const url = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
      return new Promise((resolve) => {
        const u = new URL(url);
        const req = https.request({
          hostname: u.hostname,
          path: u.pathname + u.search,
          method: 'HEAD',
          headers: { 'User-Agent': 'Mozilla/5.0' },
          timeout: 6000
        }, res => {
          const ct = res.headers['content-type'] || '';
          if (res.statusCode === 200 && ct.startsWith('image/')) {
            resolve({ id, ok: true });
          } else {
            resolve({ id, ok: false, status: res.statusCode });
          }
        });
        req.on('error', () => resolve({ id, ok: false }));
        req.on('timeout', () => { req.destroy(); resolve({ id, ok: false }); });
        req.end();
      });
    }));
    results.filter(r => r.ok).forEach(r => verified.push(r.id));
  }
  return verified;
}

