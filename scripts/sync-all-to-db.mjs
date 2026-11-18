import fs from 'fs';
import path from 'path';

const dbPath = path.resolve('travel-app', 'TravelApp.Api', 'Data', 'DbInitializer.cs');
let code = fs.readFileSync(dbPath, 'utf8');

// 1. Fix Sri Lanka Visa HeroImage
code = code.replace(
  'Id = "visa-sri-lanka-eta",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Country = "Sri Lanka",\n                Title = "Sri Lanka Electronic Travel Authorization (ETA)",\n                Description = "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Colombo, Kandy, Sigiriya and Bentota.",\n                HeroImage = "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1200&q=80",',
  'Id = "visa-sri-lanka-eta",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Country = "Sri Lanka",\n                Title = "Sri Lanka Electronic Travel Authorization (ETA)",\n                Description = "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Colombo, Kandy, Sigiriya and Bentota.",\n                HeroImage = "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=1200&q=80",'
);

// 2. Fix Singapore Visa HeroImage
code = code.replace(
  'Id = "visa-singapore-tourist",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Country = "Singapore",\n                Title = "Singapore Tourist eVisa (Level 1 Authorized Submission)",\n                Description = "Official electronic submission via Singapore ICA authorized visa agent. Delivered as electronic PDF e-Visa.",\n                HeroImage = "https://images.unsplash.com/photo-1539656363693-53415bcac9bb?auto=format&fit=crop&w=1200&q=80",',
  'Id = "visa-singapore-tourist",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Country = "Singapore",\n                Title = "Singapore Tourist eVisa (Level 1 Authorized Submission)",\n                Description = "Official electronic submission via Singapore ICA authorized visa agent. Delivered as electronic PDF e-Visa.",\n                HeroImage = "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",'
);

// 3. Fix Statue of Unity in BuildPackage
code = code.replace(
  'Id = "combo-gujarat-heritage-statue",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Title = "Gujarat Heritage & Statue of Unity Royal Pack",\n                Subtitle = "3 Nights / 4 Days | Ahmedabad, Modhera Sun Temple, Rani Ki Vav & Kevadia Tent City",\n                City = "Gujarat",\n                Price = 18900m,\n                HeroImage = "https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=1200&q=80",',
  'Id = "combo-gujarat-heritage-statue",\n                BrandId = "wanderly",\n                IsDemo = true,\n                Title = "Gujarat Heritage & Statue of Unity Royal Pack",\n                Subtitle = "3 Nights / 4 Days | Ahmedabad, Modhera Sun Temple, Rani Ki Vav & Kevadia Tent City",\n                City = "Gujarat",\n                Price = 18900m,\n                HeroImage = "https://images.unsplash.com/photo-1678038737507-91ac7e9f7843?auto=format&fit=crop&w=1200&q=80",'
);

fs.writeFileSync(dbPath, code, 'utf8');
console.log('Synchronized DbInitializer.cs with verified landmark images.');

