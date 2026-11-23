const modules = [
  'HOTEL',
  'PACKAGE',
  'TOUR',
  'FLIGHT',
  'TRANSFER',
  'VISA',
  'RESTAURANT',
  'CRUISE',
  'BUILDPACKAGE'
];

async function run() {
  for (const m of modules) {
    try {
      const res = await fetch(`http://localhost:5019/api/module-home/${m}`, {
        headers: { 'X-Brand': 'wanderly' }
      });
      if (!res.ok) {
        console.log(`${m}: HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      console.log(`=== MODULE: ${m} ===`);
      console.log(`ActionUrl: ${data.search?.actionUrl} | SubmitLabel: ${data.search?.submitLabel}`);
      if (!data.search?.fields || data.search.fields.length === 0) {
        console.log('  NO FIELDS CONFIGURED');
      } else {
        data.search.fields.forEach((f, idx) => {
          console.log(`  [${idx}] key: ${f.key} | type: ${f.type} | label: "${f.label}" | rules: ${JSON.stringify(f.rules || null)} | ds: ${f.dataSource || 'none'}`);
        });
      }
    } catch (e) {
      console.log(`${m} fetch error:`, e.message);
    }
  }
}
run();
