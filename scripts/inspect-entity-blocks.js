const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');
const lines = content.split('\n');

function inspectId(targetId) {
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(`"${targetId}"`)) {
      console.log(`\n=== Found ${targetId} around line ${i+1} ===`);
      for (let j = Math.max(0, i - 4); j < Math.min(lines.length, i + 20); j++) {
        console.log(`${j+1}: ${lines[j]}`);
      }
      break;
    }
  }
}

inspectId('act-dubai-desert-safari');
inspectId('flt-6e1401-amd-dxb');
inspectId('visa-singapore-tourist');

