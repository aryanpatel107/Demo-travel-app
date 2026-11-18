import https from 'https';

async function fetchSearch(query) {
  return new Promise((resolve) => {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const req = https.request(url, {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        const matches = d.match(/photo-[0-9]+-[0-9a-f]+/g) || [];
        resolve([...new Set(matches)]);
      });
    });
    req.on('error', () => resolve([]));
    req.write(`q=${encodeURIComponent(query)}`);
    req.end();
  });
}

(async () => {
  const q = 'site:unsplash.com hotel bedroom interior luxury';
  const found = await fetchSearch(q);
  console.log('Query:', q, '-> Found:', found.length);
  if (found.length > 0) console.log('Sample:', found.slice(0, 5));
})();

