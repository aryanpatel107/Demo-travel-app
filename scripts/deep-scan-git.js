const { execSync } = require('child_process');
const fs = require('fs');

try {
  const log = execSync('git log -p -S "images.unsplash.com"', {
    maxBuffer: 1024 * 1024 * 200,
    encoding: 'utf8',
    cwd: '.'
  });
  const matches = log.match(/photo-[0-9a-zA-Z_-]+/g) || [];
  const set = new Set(matches.map(m => m.replace('photo-', '').split('?')[0]));
  console.log('Total unique photo IDs found in git diffs:', set.size);
  fs.writeFileSync('scripts/git-all-deep-ids.json', JSON.stringify([...set], null, 2));
} catch (e) {
  console.log('Error:', e.message);
}
