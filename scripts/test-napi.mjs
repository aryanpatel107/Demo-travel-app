import https from 'https';

https.get('https://unsplash.com/napi/search/photos?query=dubai&per_page=5', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
}, res => {
  console.log('NAPI Status:', res.statusCode);
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    try {
      const json = JSON.parse(d);
      console.log('Results count:', json.results?.length);
      if (json.results) {
        json.results.forEach(r => console.log(r.id, r.urls?.raw));
      }
    } catch {
      console.log('Failed to parse JSON, first 200 chars:', d.slice(0, 200));
    }
  });
});

