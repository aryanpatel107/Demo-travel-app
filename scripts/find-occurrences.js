const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');

function findOccurrences(photoId) {
  const lines = content.split('\n');
  console.log(`\nOccurrences of ${photoId}:`);
  lines.forEach((line, idx) => {
    if (line.includes(photoId)) {
      // Find enclosing entity
      let entity = 'unknown';
      for (let i = idx; i >= Math.max(0, idx - 40); i--) {
        const m = lines[i].match(/new\s+(\w+)/);
        if (m) { entity = m[1]; break; }
        const idM = lines[i].match(/Id\s*=\s*"([^"]+)"/);
        if (idM) { entity += ` (${idM[1]})`; }
      }
      console.log(`Line ${idx+1}: [${entity}] ${line.trim()}`);
    }
  });
}

findOccurrences('photo-1542314831-068cd1dbfeeb');
findOccurrences('photo-1566073771259-6a8506099945');
findOccurrences('photo-1582719508461-905c673771fd');

