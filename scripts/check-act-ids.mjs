import fs from "fs";

const c = fs.readFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", "utf-8");
const lines = c.split("\n");
lines.forEach((l, i) => {
  if (l.includes('Id = "act-singapore') || l.includes('Id = "act-bali')) {
    console.log((i+1) + ": " + l.trim());
  }
});

