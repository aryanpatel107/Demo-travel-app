import fs from "fs";

let c = fs.readFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", "utf-8");

c = c.replace(/Id = "cruise-dubai-marina-dinner"[\s\S]*?Badge = "Day Cruise",/, (match) => {
  return match.replace('Badge = "Day Cruise",', 'Badge = "Dubai Marina Dining",');
});

c = c.replace(/Id = "cruise-costa-toscana-dubai"[\s\S]*?Badge = "7 Nights Mega Cruise",/, (match) => {
  return match.replace('Badge = "7 Nights Mega Cruise",', 'Badge = "Ultra Luxury Mega Ship",');
});

c = c.replace(/Id = "cruise-alleppey-houseboat"[\s\S]*?Badge = "Day Cruise",/, (match) => {
  return match.replace('Badge = "Day Cruise",', 'Badge = "Kerala Backwaters",');
});

c = c.replace(/Id = "cruise-cordelia-mumbai-diu"[\s\S]*?Badge = "2 Nights Cruise",/, (match) => {
  return match.replace('Badge = "2 Nights Cruise",', 'Badge = "Weekend Ocean Gateway",');
});

c = c.replace(/Id = "cruise-cordelia-mumbai-goa-lakshadweep"[\s\S]*?Badge = "4 Nights Cruise",/, (match) => {
  return match.replace('Badge = "4 Nights Cruise",', 'Badge = "Lakshadweep Islands",');
});

c = c.replace(/Id = "cruise-genting-dream-singapore"[\s\S]*?Badge = "4 Nights Cruise",/, (match) => {
  return match.replace('Badge = "4 Nights Cruise",', 'Badge = "Halal & Jain Galleys",');
});

c = c.replace(/Id = "cruise-sundarbans-steamer"[\s\S]*?Badge = "1 Night Cruise",/, (match) => {
  return match.replace('Badge = "1 Night Cruise",', 'Badge = "Wildlife River Safari",');
});

c = c.replace(/Id = "cruise-egypt-nile-steigenberger"[\s\S]*?Badge = "4 Nights Nile Cruise",/, (match) => {
  return match.replace('Badge = "4 Nights Nile Cruise",', 'Badge = "Historic Pharaohs Route",');
});

fs.writeFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", c, "utf-8");
console.log("Updated cruise Badges in DbInitializer.cs successfully!");

