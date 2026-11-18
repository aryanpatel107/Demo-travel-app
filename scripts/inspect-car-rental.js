const fs = require('fs');
const content = fs.readFileSync('travel-app/TravelApp.Api/Data/DbInitializer.cs', 'utf-8');
const lines = content.split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('"car-perodua-myvi-langkawi"')) {
    console.log(`Found CarRental around line ${i+1}:`);
    for (let j = Math.max(0, i - 4); j < Math.min(lines.length, i + 35); j++) {
      console.log(`${j+1}: ${lines[j]}`);
    }
    break;
  }
}

