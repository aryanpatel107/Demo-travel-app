import fs from "fs";

let c = fs.readFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", "utf-8");
c = c.replace(
  /DurationNights = 4,[\r\n\s]+Badge = "Halal & Jain Galleys"[\r\n\s]+Currency = "INR",[\r\n\s]+Badge = "4 Nights Cruise",/,
  'DurationNights = 4,\r\n                Price = 42000m,\r\n                Currency = "INR",\r\n                Badge = "Halal & Jain Galleys",'
);

fs.writeFileSync("travel-app/TravelApp.Api/Data/DbInitializer.cs", c, "utf-8");
console.log("Fixed Spectrum of the Seas cruise fields!");

