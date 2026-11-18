import fs from "fs";

let c = fs.readFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", "utf-8");
const lines = c.split("\n");

// Replace line 3979 (0-indexed) with Price and remove line 3981
lines[3979] = '                Price = 42000m,\r';
lines[3980] = '                Currency = "INR",\r';
lines[3981] = '                Badge = "Halal & Jain Galleys",\r';

fs.writeFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", lines.join("\n"), "utf-8");
console.log("Fixed lines 3979-3981!");

