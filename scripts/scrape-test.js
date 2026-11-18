const https = require('https');

https.get('https://unsplash.com/s/photos/varanasi-ghat', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
  let html = '';
  res.on('data', d => html += d);
  res.on('end', () => {
    const urls = html.match(/https:\/\/images\.unsplash\.com\/photo-[^"'\s\<\>]+/g) || [];
    const cleanUrls = [...new Set(urls.map(u => u.split('?')[0]))];
    console.log('Found photo URLs:', cleanUrls.length);
    console.log(cleanUrls.slice(0, 5));
  });
}).on('error', err => console.log('Err:', err.message));
