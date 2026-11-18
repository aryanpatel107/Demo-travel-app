import https from 'https';

async function fetchHtml(urlStr) {
  return new Promise((resolve) => {
    let target = urlStr;
    if (target.startsWith('/')) {
      target = 'https://unsplash.com' + target;
    }
    https.get(target, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let loc = res.headers.location;
        if (loc.startsWith('/')) loc = 'https://unsplash.com' + loc;
        return resolve(fetchHtml(loc));
      }
      let html = '';
      res.on('data', c => html += c);
      res.on('end', () => resolve(html));
    }).on('error', () => resolve(''));
  });
}

const urls = [
  'https://unsplash.com/photos/sunset-illuminates-sigiriya-rock-fortress-r-vUs1jhhLA',
  'https://unsplash.com/photos/singapore-skyline-with-marina-bay-sands-and-ferris-wheel-u_rT9h_uK7s'
];

(async () => {
  for (const u of urls) {
    const html = await fetchHtml(u);
    const matches = [...html.matchAll(/images\.unsplash\.com\/(photo-[a-zA-Z0-9_-]+)/g)].map(m => m[1]);
    console.log(u.split('/').pop(), '->', [...new Set(matches)]);
  }
})();
