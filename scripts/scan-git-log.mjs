import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

try {
  const log = execSync('git log -p', {
    maxBuffer: 1024 * 1024 * 100,
    encoding: 'utf8',
    cwd: 'travel-app'
  });
  const matches = log.match(/photo-[0-9]+-[0-9a-f]+/g) || [];
  const set = new Set(matches);
  console.log('Unique photo IDs in git log:', set.size);
  if (fs.existsSync('travel-app/scripts/all-found-ids.json')) {
    const existing = JSON.parse(fs.readFileSync('travel-app/scripts/all-found-ids.json', 'utf8'));
    existing.forEach(id => set.add(id));
  }
  console.log('Combined unique IDs:', set.size);
  fs.writeFileSync('travel-app/scripts/all-found-ids.json', JSON.stringify([...set], null, 2));
} catch (e) {
  console.error(e.message);
}

