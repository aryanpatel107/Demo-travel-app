const fs = require('fs');
const content = fs.readFileSync('travel-app/scripts/IMAGE_VERIFICATION.md', 'utf-8');
const lines = content.split('\n').filter(l => l.startsWith('| **'));

const items = [];
lines.forEach(l => {
  const parts = l.split('|').map(s => s.trim());
  const mod = parts[1].replace(/\*\*/g, '');
  const id = parts[2].replace(/`/g, '');
  const title = parts[3];
  const urlM = parts[4].match(/\((https:\/\/images\.unsplash\.com\/[^\)]+)\)/);
  if (urlM) {
    items.push({ mod, id, title, url: urlM[1] });
  }
});

const fixes = {
  'act-dubai-desert-safari': 'https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?auto=format&fit=crop&w=1200&q=80',
  'cruise-dubai-marina-glass-dhow': 'https://images.unsplash.com/photo-1578895101408-1a36b834405b?auto=format&fit=crop&w=1200&q=80',
  'cruise-costa-toscana-dubai': 'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1200&q=80',
  'cruise-alleppey-houseboat': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
  'trf-cochin-airport-munnar': 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1200&q=80',
  'combo-gujarat-heritage-statue': 'https://images.unsplash.com/photo-1678038737507-91ac7e9f7843?auto=format&fit=crop&w=1200&q=80',
  'visa-sri-lanka-eta': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1200&q=80',
  'visa-singapore-tourist': 'https://images.unsplash.com/photo-1539656363693-53415bcac9bb?auto=format&fit=crop&w=1200&q=80',
  'trf-ahmedabad-statue-unity': 'https://images.unsplash.com/photo-1621859294461-2e6e4bf0e689?auto=format&fit=crop&w=1200&q=80',
  'pkg-palitana-shatrunjaya-jain': 'https://images.unsplash.com/photo-1699951794769-3999ca3e6f88?auto=format&fit=crop&w=1200&q=80',
  // And for flights that shared URLs with tours/visas:
  'flt-6e1401-amd-dxb': 'https://images.unsplash.com/photo-1520437358207-323b43b50729?auto=format&fit=crop&w=600&q=80',
  'flt-sq421-bom-sin': 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=600&q=80',
  'flt-tg316-del-bkk': 'https://images.unsplash.com/photo-1569629743817-70d8db6c323b?auto=format&fit=crop&w=600&q=80',
  'flt-mh187-bom-dps': 'https://images.unsplash.com/photo-1583416750470-965b2707b355?auto=format&fit=crop&w=600&q=80',
  'flt-qp1342-amd-gox': 'https://images.unsplash.com/photo-1579202673506-ca3ce28943ef?auto=format&fit=crop&w=600&q=80',
  'flt-ra206-del-ktm': 'https://images.unsplash.com/photo-1529074963764-98f45c47344b?auto=format&fit=crop&w=600&q=80',
  'flt-ba138-bom-lhr': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80',
  'flt-ix197-stv-dxb': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80'
};

for (const it of items) {
  if (fixes[it.id]) {
    it.url = fixes[it.id];
  }
}

const urlMap = new Map();
items.forEach(it => {
  if (!urlMap.has(it.url)) urlMap.set(it.url, []);
  urlMap.get(it.url).push(it);
});

console.log('After fixes:');
console.log('Total items:', items.length);
console.log('Unique URLs:', urlMap.size);
const dups = Array.from(urlMap.entries()).filter(([u, list]) => list.length > 1);
console.log('Duplicates count:', dups.length);
dups.forEach(([u, list]) => {
  console.log(`\n${list.length}x: ${u}`);
  list.forEach(i => console.log(`  - [${i.mod}] ${i.id}: "${i.title}"`));
});
