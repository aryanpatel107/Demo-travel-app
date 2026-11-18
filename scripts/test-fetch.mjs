import https from 'https';

function get(url) {
  https.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  }, res => {
    console.log('Status:', res.statusCode, 'Location:', res.headers.location);
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      let loc = res.headers.location;
      if (loc.startsWith('/')) loc = 'https://unsplash.com' + loc;
      get(loc);
    } else {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        const urls = d.match(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9_-]+/g) || [];
        console.log('Found photo URLs:', [...new Set(urls)].slice(0, 5));
      });
    }
  });
}

get('https://unsplash.com/photos/ZO3a9GIWaho');
