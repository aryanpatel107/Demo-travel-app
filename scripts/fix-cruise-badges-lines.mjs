import fs from "fs";

let c = fs.readFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", "utf-8");
const lines = c.split("\n");

lines[3775] = '                Badge = "Dubai Marina Dining",';
lines[3815] = '                Badge = "Ultra Luxury Mega Ship",';
lines[3860] = '                Badge = "Kerala Backwaters",';
lines[3899] = '                Badge = "Weekend Ocean Gateway",';
lines[3939] = '                Badge = "Lakshadweep Islands",';
lines[3979] = '                Badge = "Halal & Jain Galleys",';
lines[4022] = '                Badge = "Wildlife River Safari",';
lines[4062] = '                Badge = "Historic Pharaohs Route",';

fs.writeFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", lines.join("\n"), "utf-8");
console.log("Clean line replacement done!");

