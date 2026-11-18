import fs from "fs";

const controllers = [
  { file: "ToursController.cs", allowed: 'new[] { "tour", "tours" }' },
  { file: "HotelsController.cs", allowed: 'new[] { "hotel", "hotels" }' },
  { file: "PackagesController.cs", allowed: 'new[] { "package", "packages" }' },
  { file: "CarRentalsController.cs", allowed: 'new[] { "carrental", "car_rental", "car", "cars" }' },
  { file: "CruisesController.cs", allowed: 'new[] { "cruise", "cruises" }' },
  { file: "TransfersController.cs", allowed: 'new[] { "transfer", "transfers" }' },
  { file: "VisasController.cs", allowed: 'new[] { "visa", "visas" }' },
  { file: "RestaurantsController.cs", allowed: 'new[] { "restaurant", "restaurants" }' },
  { file: "FlightsController.cs", allowed: 'new[] { "flight", "flights" }' },
];

for (const c of controllers) {
  const p = `travel-app/TravelApp.Api/Controllers/${c.file}`;
  if (!fs.existsSync(p)) continue;
  let code = fs.readFileSync(p, "utf-8");

  // Add [FromQuery] string? module = null if not already there
  if (!code.includes("string? module = null")) {
    code = code.replace(
      /public async Task<ActionResult<[^>]+>> GetAll\(/,
      `public async Task<ActionResult<IEnumerable<object>>> GetAll(\n        [FromQuery] string? module = null,`
    );

    // If GetAll doesn't have object, replace carefully
    if (!code.includes("string? module = null")) {
      code = code.replace(
        /public async Task<ActionResult<IEnumerable<([^>]+)>>> GetAll\(/,
        `public async Task<ActionResult<IEnumerable<$1>>> GetAll(\n        [FromQuery] string? module = null,`
      );
    }
  }

  // Add module check at start of GetAll
  if (!code.includes("var allowedModules =")) {
    const checkSnippet = `
        if (!string.IsNullOrWhiteSpace(module))
        {
            var allowedModules = ${c.allowed};
            if (!allowedModules.Contains(module.Trim().ToLowerInvariant()))
            {
                return Ok(Array.Empty<object>());
            }
        }
`;
    // Insert right after var targetBrand = ...
    code = code.replace(
      /(var targetBrand = [^;]+;)/,
      `$1\n${checkSnippet}`
    );
  }

  fs.writeFileSync(p, code, "utf-8");
  console.log(`Updated ${c.file}`);
}

