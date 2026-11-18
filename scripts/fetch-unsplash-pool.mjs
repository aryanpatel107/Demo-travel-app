import https from 'https';

async function searchDuck(query) {
  return new Promise((resolve) => {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    https.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        const matches = data.match(/photo-[0-9]+-[0-9a-f]+/g) || [];
        resolve([...new Set(matches)]);
      });
    }).on('error', () => resolve([]));
  });
}

(async () => {
  const queries = [
    'site:unsplash.com/photos hotel room interior',
    'site:unsplash.com/photos luxury hotel resort',
    'site:unsplash.com/photos travel luggage flight',
    'site:unsplash.com/photos rental car suv',
    'site:unsplash.com/photos cruise liner ship ocean',
    'site:unsplash.com/photos indian food curry thali',
    'site:unsplash.com/photos dubai marina skyline',
    'site:unsplash.com/photos bali ubu temple beach',
    'site:unsplash.com/photos singapore marina sands',
    'site:unsplash.com/photos thailand bangkok temple'
  ];

  const allFound = new Set();
  for (const q of queries) {
    const ids = await searchDuck(q);
    console.log(q, '-> found:', ids.length);
    ids.forEach(id => allFound.add(id));
  }
  console.log('Total unique candidate IDs found:', allFound.size);
})();

