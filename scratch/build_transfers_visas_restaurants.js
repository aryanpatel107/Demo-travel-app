const fs = require('fs');
const path = require('path');

function makeReview(author, location, rating, title, comment, date) {
  return {
    AuthorName: author,
    AuthorLocation: location,
    Rating: rating,
    Title: title,
    Comment: comment,
    Date: date || "October 2026",
    IsVerified: true
  };
}

function makeVehicle(model, category, maxPax, maxBags, price, currency, img, features) {
  return {
    Id: model.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    VehicleModel: model,
    Category: category,
    MaxPax: maxPax,
    MaxBags: maxBags,
    Price: price,
    Currency: currency,
    ImageUrl: img,
    Features: features || ["Air Conditioned", "Professional Uniformed Chauffeur", "Flight Delay Tracking", "Bottled Water"]
  };
}

// -------------------------------------------------------------
// 3) TRANSFERS (6 for wanderly, 6 for travelpro)
// -------------------------------------------------------------
const TRANSFERS = [
  // wanderly 1
  {
    Id: "trf-dubai-airport-downtown",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Dubai Airport (DXB) to Downtown / Marina Private Transfer",
    Route: "Dubai International Airport (DXB) ⇄ Downtown / Dubai Marina / Palm Jumeirah",
    City: "Dubai",
    Country: "United Arab Emirates",
    LuggageRules: "1 Suitcase (up to 28 inches) + 1 Carry-on bag per passenger.",
    CancellationPolicy: "Free cancellation up to 6 hours before scheduled flight arrival time.",
    Rating: 4.9,
    ReviewsCount: 380,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Previa Family Van", "Family MPV", 5, 5, 2200, "INR", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["Spacious 7-Seater", "Dedicated Luggage Trunk", "Gujarati-Speaking Driver Available"]),
      makeVehicle("Lexus ES 300h Executive", "Executive Sedan", 3, 3, 3100, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Leather Seating", "High-Speed In-Car Wi-Fi", "Quiet Hybrid Drive"])
    ],
    Reviews: [
      makeReview("Haresh Savani", "Surat, India", 5.0, "Driver was holding nameboard right at arrivals", "Very smooth after a long flight, vehicle was spotless.")
    ]
  },
  // wanderly 2 (NEW)
  {
    Id: "trf-goa-airport-resorts",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Goa Dabolim / Mopa Airport to Beach Resorts",
    Route: "Goa Airport (GOI / GOX) ⇄ North Goa (Calangute/Candolim) & South Goa (Cavelossim)",
    City: "Goa",
    Country: "India",
    LuggageRules: "Standard 1 check-in bag + 1 handbag per traveler.",
    CancellationPolicy: "Free cancellation up to 4 hours before pickup.",
    Rating: 4.8,
    ReviewsCount: 290,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Maruti Ertiga AC", "Sedan / MPV", 4, 3, 1800, "INR", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["Chilled AC", "Toll & Parking Included", "Experienced Local Driver"]),
      makeVehicle("Toyota Innova Crysta", "Premium SUV", 6, 5, 2600, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Captain Seats", "Generous Luggage Boot", "Complimentary Water"])
    ],
    Reviews: [
      makeReview("Dhaval Shah", "Ahmedabad, India", 4.9, "Clean Innova and polite driver", "Took us directly to our South Goa resort with zero hassle.")
    ]
  },
  // wanderly 3 (NEW)
  {
    Id: "trf-mumbai-airport-city",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Mumbai Airport (BOM) to South Mumbai / Suburbs Private Transfer",
    Route: "Chhatrapati Shivaji Maharaj Airport (BOM) ⇄ Bandra / BKC / Colaba / Marine Drive",
    City: "Mumbai",
    Country: "India",
    LuggageRules: "1 Large suitcase + 1 cabin bag per seat.",
    CancellationPolicy: "Free cancellation up to 3 hours before flight touchdown.",
    Rating: 4.8,
    ReviewsCount: 310,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Maruti Dzire AC", "Sedan", 3, 2, 1600, "INR", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["AC Comfort", "Bandra-Worli Sea Link Toll Included", "Instant Pickup"]),
      makeVehicle("Toyota Innova Crysta", "Executive MPV", 6, 5, 2400, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Plush Seating", "Full Family Boot Space", "Uniformed Chauffeur"])
    ],
    Reviews: [
      makeReview("Kishore Vora", "Rajkot, India", 4.8, "Fast pickup at Terminal 2", "Driver called upon landing and was waiting at parking pillar.")
    ]
  },
  // wanderly 4 (NEW)
  {
    Id: "trf-cochin-airport-munnar",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Cochin Airport (COK) to Munnar Hill Station Private Transfer",
    Route: "Cochin International Airport (COK) ⇄ Munnar Tea Gardens / Resort Drop",
    City: "Cochin",
    Country: "India",
    LuggageRules: "Standard baggage allowance.",
    CancellationPolicy: "Free cancellation up to 6 hours before departure.",
    Rating: 4.9,
    ReviewsCount: 220,
    Images: [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Innova Crysta AC", "Hills SUV", 6, 5, 3400, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Expert Hill Chauffeur", "Waterfall Photo Stops Included", "Smooth Hill Cornering"])
    ],
    Reviews: [
      makeReview("Geeta Soni", "Vadodara, India", 5.0, "Scenic 4 hour hill journey", "Driver stopped at Cheeyappara falls for tea and photos.")
    ]
  },
  // wanderly 5 (NEW)
  {
    Id: "trf-jaipur-airport-heritage",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Jaipur Airport (JAI) to Old City / Heritage Hotels Private Transfer",
    Route: "Jaipur International Airport (JAI) ⇄ Bani Park / C-Scheme / Amer / Old City",
    City: "Jaipur",
    Country: "India",
    LuggageRules: "1 Suitcase + 1 small bag per seat.",
    CancellationPolicy: "Free cancellation up to 3 hours before arrival.",
    Rating: 4.8,
    ReviewsCount: 180,
    Images: [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Etios AC", "Sedan", 3, 2, 1200, "INR", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["AC Sedan", "Airport Toll Included", "Fast Navigation"]),
      makeVehicle("Toyota Innova Crysta", "Premium SUV", 6, 5, 1900, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Spacious Interior", "Family Comfort", "Chilled Bottled Water"])
    ],
    Reviews: [
      makeReview("Kamlesh Jain", "Mumbai, India", 4.9, "Punctual and courteous driver", "Very clean car and helpful with heavy bags.")
    ]
  },
  // wanderly 6 (NEW)
  {
    Id: "trf-delhi-airport-agra",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Delhi IGI Airport (DEL) to Agra Taj Mahal Express Highway Transfer",
    Route: "Indira Gandhi International Airport (DEL) ⇄ Agra City / Taj Mahal Hotels",
    City: "Delhi",
    Country: "India",
    LuggageRules: "Standard luggage space for up to 5 bags.",
    CancellationPolicy: "Free cancellation up to 6 hours before departure.",
    Rating: 4.9,
    ReviewsCount: 260,
    Images: [
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Innova Crysta", "Express Cruiser", 6, 5, 4200, "INR", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Yamuna Expressway Fast Tag Included", "Complimentary Refreshments", "Smooth 3.5h Non-Stop Ride"])
    ],
    Reviews: [
      makeReview("Paresh Patel", "Surat, India", 5.0, "Smooth highway drive to Agra", "Driver was very responsible, drove safely on Yamuna Expressway.")
    ]
  },

  // travelpro 1
  {
    Id: "trf-bali-airport-seminyak",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Bali Ngurah Rai Airport (DPS) to Seminyak / Canggu Private Transfer",
    Route: "Denpasar Airport (DPS) ⇄ Kuta / Seminyak / Canggu / Sanur",
    City: "Bali",
    Country: "Indonesia",
    LuggageRules: "1 Large suitcase + 1 backpack per traveler.",
    CancellationPolicy: "Free cancellation up to 4 hours before flight touchdown.",
    Rating: 4.9,
    ReviewsCount: 420,
    Images: [
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Avanza MPV", "Standard MPV", 4, 3, 24, "USD", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["Cold AC", "Sim Card Setup Assistance", "Airport Parking Fee Included"]),
      makeVehicle("Toyota HiAce Luxury Van", "Large Van", 10, 8, 48, "USD", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Ideal for Groups & Surfers", "High Roof Interior", "Cold Towels & Water"])
    ],
    Reviews: [
      makeReview("Liam Thorne", "Sydney, Australia", 5.0, "Easiest airport arrival in Bali", "Driver Ketut met us right past customs with a cold towel and cold water.")
    ]
  },
  // travelpro 2 (NEW)
  {
    Id: "trf-bangkok-airport-sukhumvit",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Bangkok Suvarnabhumi Airport (BKK) to Downtown Sukhumvit",
    Route: "Suvarnabhumi Airport (BKK) ⇄ Sukhumvit / Silom / Siam / Sathorn",
    City: "Bangkok",
    Country: "Thailand",
    LuggageRules: "Standard luggage space.",
    CancellationPolicy: "Free cancellation up to 4 hours before landing.",
    Rating: 4.8,
    ReviewsCount: 360,
    Images: [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Camry Executive", "Executive Sedan", 3, 3, 32, "USD", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Expressway Tolls Included", "Leather Interior", "Fast English Dispatch"])
    ],
    Reviews: [
      makeReview("Oliver Chen", "Hong Kong", 4.9, "Fast and comfortable", "Bypassed city traffic via elevated expressway directly to hotel.")
    ]
  },
  // travelpro 3 (NEW)
  {
    Id: "trf-singapore-airport-marina",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Singapore Changi Airport (SIN) to Marina Bay / Orchard Road",
    Route: "Changi Airport (Terminals 1-4) ⇄ Marina Bay / Orchard / Sentosa Island",
    City: "Singapore",
    Country: "Singapore",
    LuggageRules: "1 Suitcase + 1 bag per person.",
    CancellationPolicy: "Free cancellation up to 2 hours before scheduled arrival.",
    Rating: 4.9,
    ReviewsCount: 490,
    Images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Mercedes E-Class Sedan", "Luxury Sedan", 3, 3, 38, "USD", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Immaculate Mercedes Comfort", "Flight Tracker Included", "Meet & Greet at Belt Exit"])
    ],
    Reviews: [
      makeReview("Charlotte Brown", "London, UK", 5.0, "First class transfer in Singapore", "Driver was waiting at arrival gate and vehicle was pristine.")
    ]
  },
  // travelpro 4 (NEW)
  {
    Id: "trf-tokyo-airport-shinjuku",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Tokyo Haneda Airport (HND) to Shinjuku / Shibuya Private Van",
    Route: "Haneda Airport (HND) ⇄ Shinjuku / Shibuya / Ginza / Roppongi",
    City: "Tokyo",
    Country: "Japan",
    LuggageRules: "Generous space for oversized winter bags.",
    CancellationPolicy: "Free cancellation up to 6 hours before arrival.",
    Rating: 4.9,
    ReviewsCount: 380,
    Images: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Alphard VIP Van", "VIP Van", 5, 5, 75, "USD", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Executive Reclining Captain Seats", "Automatic Sliding Doors", "Bilingual Chauffeur"])
    ],
    Reviews: [
      makeReview("Marcus Vance", "Seattle, USA", 5.0, "Super comfortable after 11 hour flight", "The Alphard is the ultimate way to arrive in Tokyo.")
    ]
  },
  // travelpro 5 (NEW)
  {
    Id: "trf-phuket-airport-patong",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Phuket International Airport (HKT) to Patong Beach / Kata",
    Route: "Phuket Airport (HKT) ⇄ Patong / Kata / Karon / Bang Tao",
    City: "Phuket",
    Country: "Thailand",
    LuggageRules: "1 Suitcase + 1 beach bag per seat.",
    CancellationPolicy: "Free cancellation up to 4 hours before landing.",
    Rating: 4.8,
    ReviewsCount: 290,
    Images: [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Toyota Commuter Van", "Minibus", 9, 8, 28, "USD", "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80", ["High Roof AC Van", "Luggage Trailer on Request", "Airport Gate Pickup"])
    ],
    Reviews: [
      makeReview("Elena Rostova", "Berlin, Germany", 4.8, "Affordable and very reliable", "Driver was helpful with our dive bags.")
    ]
  },
  // travelpro 6 (NEW)
  {
    Id: "trf-danang-airport-hoian",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Da Nang Airport (DAD) to Hoi An Ancient Town Private Transfer",
    Route: "Da Nang Airport (DAD) ⇄ Hoi An Old Town / An Bang Beach Resorts",
    City: "Da Nang",
    Country: "Vietnam",
    LuggageRules: "1 Bag per person.",
    CancellationPolicy: "Free cancellation up to 3 hours before arrival.",
    Rating: 4.9,
    ReviewsCount: 240,
    Images: [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    VehicleTypes: [
      makeVehicle("Hyundai Starex AC Van", "Minivan", 5, 5, 22, "USD", "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", ["Scenic 45-min Coastal Drive", "Fixed Net Price", "English-Friendly Driver"])
    ],
    Reviews: [
      makeReview("Pierre Dubois", "Lyon, France", 5.0, "Smooth 45 minute drive to Hoi An", "Clean modern van and very pleasant driver.")
    ]
  }
];

// -------------------------------------------------------------
// 4) VISAS (6 for wanderly, 6 for travelpro)
// -------------------------------------------------------------
const VISAS = [
  // wanderly 1
  {
    Id: "visa-uae-dubai",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "United Arab Emirates",
    Title: "Dubai / UAE Express Tourist eVisa",
    Description: "Fast-track, 100% paperless electronic visa issued directly through GDRFA / ICP immigration. Trusted by over 25,000 Indian tourists and family travelers.",
    HeroImage: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "uae-30-single", Name: "30-Day Express Tourist eVisa", ProcessingTime: "24 to 48 Hours", Fees: 6800, Currency: "INR", Validity: "60 Days from issue", StayDuration: "30 Days", EntryType: "Single Entry" },
      { Id: "uae-60-single", Name: "60-Day Leisure Long-Stay eVisa", ProcessingTime: "48 to 72 Hours", Fees: 11500, Currency: "INR", Validity: "60 Days from issue", StayDuration: "60 Days", EntryType: "Single Entry" },
      { Id: "uae-30-multi", Name: "30-Day Multiple Entry eVisa", ProcessingTime: "2 to 3 Working Days", Fees: 14200, Currency: "INR", Validity: "60 Days from issue", StayDuration: "30 Days Total", EntryType: "Multiple Entry" }
    ],
    DocumentsRequired: [
      "Colour scan of Passport Front and Back pages (minimum 6 months validity)",
      "Passport-sized photograph with clear white background",
      "Confirmed round-trip flight booking (GujjuTours can assist with dummy tickets)",
      "PAN Card copy of primary applicant"
    ],
    Faqs: [
      { Question: "Is physical passport submission required?", Answer: "No! The UAE tourist visa is 100% electronic. You simply print the PDF eVisa sent to your email and present it at airport immigration." },
      { Question: "Can minor children apply without parents?", Answer: "Children under 18 must apply alongside their father or mother with birth certificate copies attached." }
    ]
  },
  // wanderly 2 (NEW)
  {
    Id: "visa-singapore-tourist",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "Singapore",
    Title: "Singapore Tourist eVisa (Level 1 Authorized Submission)",
    Description: "Official electronic submission via Singapore ICA authorized visa agent. Delivered as electronic PDF with QR verification.",
    HeroImage: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "sg-tourist-30", Name: "30-Day Multiple Entry Tourist Visa", ProcessingTime: "3 to 4 Working Days", Fees: 2900, Currency: "INR", Validity: "Up to 2 Years", StayDuration: "Up to 30 Days per entry", EntryType: "Multiple Entry" }
    ],
    DocumentsRequired: ["Passport scan front & back", "Singapore Form 14A duly signed", "Two studio photos (35x45mm, matte finish)", "Covering letter explaining travel purpose", "Bank statement of past 3 months"],
    Faqs: [
      { Question: "How long is the Singapore visa valid for?", Answer: "Singapore immigration grants multiple entry validity ranging from 1 month up to 2 years at officer discretion." }
    ]
  },
  // wanderly 3 (NEW)
  {
    Id: "visa-thailand-evisa",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "Thailand",
    Title: "Thailand Tourist eVisa & Fast-Track Assistance",
    Description: "Electronic tourist visa pre-approval bypassing long airport queues at Bangkok and Phuket.",
    HeroImage: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.8,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "th-evisa-60", Name: "60-Day Single Entry Tourist eVisa", ProcessingTime: "3 to 5 Working Days", Fees: 3200, Currency: "INR", Validity: "90 Days", StayDuration: "60 Days", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Passport bio page scan", "Photograph taken within 6 months", "Confirmed hotel booking voucher", "Flight itinerary"],
    Faqs: [
      { Question: "Can Indian passport holders get Visa On Arrival?", Answer: "Yes, Visa On Arrival is available, but applying for eVisa in advance avoids the 1-2 hour queue at airport immigration." }
    ]
  },
  // wanderly 4 (NEW)
  {
    Id: "visa-malaysia-evisa",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "Malaysia",
    Title: "Malaysia eNTRI / Tourist eVisa",
    Description: "Official electronic travel authorization for Indian tourists visiting Kuala Lumpur and Penang.",
    HeroImage: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.8,
    SuccessRate: 98,
    VisaTypes: [
      { Id: "my-evisa-30", Name: "30-Day Single Entry Tourist eVisa", ProcessingTime: "2 to 3 Working Days", Fees: 2400, Currency: "INR", Validity: "90 Days", StayDuration: "30 Days", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Passport bio page scan", "White background digital photo", "Confirmed flight return ticket", "Hotel booking confirmation"],
    Faqs: [
      { Question: "Is physical biometric appointment required?", Answer: "No, Malaysia tourist visa is completely online and received via email." }
    ]
  },
  // wanderly 5 (NEW)
  {
    Id: "visa-vietnam-evisa",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "Vietnam",
    Title: "Vietnam 30-Day / 90-Day Electronic Tourist Visa",
    Description: "Direct electronic visa approved by Vietnam Immigration Department with QR code verification.",
    HeroImage: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "vn-evisa-30", Name: "30-Day Single Entry eVisa", ProcessingTime: "3 Working Days", Fees: 2100, Currency: "INR", Validity: "30 Days", StayDuration: "30 Days", EntryType: "Single Entry" },
      { Id: "vn-evisa-90", Name: "90-Day Multiple Entry eVisa", ProcessingTime: "3 to 4 Working Days", Fees: 4200, Currency: "INR", Validity: "90 Days", StayDuration: "90 Days", EntryType: "Multiple Entry" }
    ],
    DocumentsRequired: ["Clear passport scan", "Square digital photo without spectacles"],
    Faqs: [
      { Question: "Can I enter through any airport in Vietnam?", Answer: "Yes, the eVisa is accepted at all 8 international airports including Hanoi, Da Nang, and Ho Chi Minh City." }
    ]
  },
  // wanderly 6 (NEW)
  {
    Id: "visa-sri-lanka-eta",
    BrandId: "wanderly",
    IsDemo: true,
    Country: "Sri Lanka",
    Title: "Sri Lanka Electronic Travel Authorization (ETA)",
    Description: "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Colombo, Kandy and Bentota.",
    HeroImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 100,
    VisaTypes: [
      { Id: "lk-eta-30", Name: "30-Day Double Entry Tourist ETA", ProcessingTime: "12 to 24 Hours", Fees: 3600, Currency: "INR", Validity: "180 Days", StayDuration: "30 Days", EntryType: "Double Entry" }
    ],
    DocumentsRequired: ["Passport bio page copy", "Travel dates"],
    Faqs: [
      { Question: "Can I extend my stay in Sri Lanka?", Answer: "Yes, ETA holders can extend their stay up to 270 days at the Department of Immigration in Colombo." }
    ]
  },

  // travelpro 1
  {
    Id: "visa-indonesia-voa",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "Indonesia",
    Title: "Indonesia Bali Electronic Visa on Arrival (e-VOA)",
    Description: "Official electronic Visa on Arrival avoiding airport queues at Denpasar (DPS) and Jakarta (CGK).",
    HeroImage: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 100,
    VisaTypes: [
      { Id: "id-evoa-30", Name: "30-Day e-VOA Tourist Clearance", ProcessingTime: "24 Hours", Fees: 45, Currency: "USD", Validity: "90 Days to enter", StayDuration: "30 Days (Extendable)", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Passport photo page with min 6 months validity", "Digital personal photo", "Return air ticket"],
    Faqs: [
      { Question: "Can the 30-day e-VOA be extended in Bali?", Answer: "Yes, it can be extended online for an additional 30 days without visiting immigration." }
    ]
  },
  // travelpro 2 (NEW)
  {
    Id: "visa-japan-tourist",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "Japan",
    Title: "Japan Short-Term Single / Double Entry Tourist eVisa",
    Description: "Digital tourist visa for eligible international passport holders visiting Tokyo, Kyoto and Osaka.",
    HeroImage: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 98,
    VisaTypes: [
      { Id: "jp-evisa-90", Name: "90-Day Short-Term Tourist Visa", ProcessingTime: "5 Working Days", Fees: 55, Currency: "USD", Validity: "90 Days", StayDuration: "Up to 90 Days", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Valid passport scan", "Proof of financial stability (recent bank statement)", "Travel schedule / hotel bookings"],
    Faqs: [
      { Question: "How is the Japan eVisa verified at the airport?", Answer: "You display the 'Visa Issuance Notice' on your smartphone browser at airline check-in." }
    ]
  },
  // travelpro 3 (NEW)
  {
    Id: "visa-singapore-entry",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "Singapore",
    Title: "Singapore Electronic Arrival & Tourist Visa",
    Description: "Fast-track electronic submission for leisure and business travelers visiting Singapore.",
    HeroImage: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "sg-evisa-intl", Name: "Singapore Tourist eVisa Service", ProcessingTime: "2 to 3 Working Days", Fees: 35, Currency: "USD", Validity: "Up to 2 Years", StayDuration: "30 Days per visit", EntryType: "Multiple Entry" }
    ],
    DocumentsRequired: ["Passport bio page", "Digital photo with white background", "Hotel details"],
    Faqs: [
      { Question: "Do US or EU passport holders need a visa?", Answer: "US and EU passport holders enjoy 90-day visa-free entry but must complete the SG Arrival Card." }
    ]
  },
  // travelpro 4 (NEW)
  {
    Id: "visa-thailand-tourist",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "Thailand",
    Title: "Thailand 60-Day Tourist eVisa Service",
    Description: "Official electronic tourist visa pre-cleared by Royal Thai Embassy with direct PDF delivery.",
    HeroImage: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.8,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "th-tourist-60-intl", Name: "60-Day Single Entry eVisa", ProcessingTime: "3 to 4 Working Days", Fees: 48, Currency: "USD", Validity: "90 Days", StayDuration: "60 Days", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Passport valid for 6 months", "Financial proof ($700 USD per person)", "Flight & stay voucher"],
    Faqs: [
      { Question: "Can this visa be extended while inside Thailand?", Answer: "Yes, it can be extended for an extra 30 days at any local Thai immigration office for 1,900 THB." }
    ]
  },
  // travelpro 5 (NEW)
  {
    Id: "visa-vietnam-multi-entry",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "Vietnam",
    Title: "Vietnam 90-Day Multiple Entry Tourist eVisa",
    Description: "Flexible 90-day electronic visa allowing multiple entries across Vietnam, Cambodia and Laos trips.",
    HeroImage: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "vn-multi-90", Name: "90-Day Multiple Entry eVisa", ProcessingTime: "3 Working Days", Fees: 65, Currency: "USD", Validity: "90 Days", StayDuration: "90 Days", EntryType: "Multiple Entry" }
    ],
    DocumentsRequired: ["Passport bio scan", "Digital portrait without glasses"],
    Faqs: [
      { Question: "Can I enter via land border crossings?", Answer: "Yes, the 90-day eVisa is valid for 33 international entry ports including land borders with Laos and Cambodia." }
    ]
  },
  // travelpro 6 (NEW)
  {
    Id: "visa-uae-tourist-intl",
    BrandId: "travelpro",
    IsDemo: true,
    Country: "United Arab Emirates",
    Title: "UAE Dubai 30/60 Days Multi-Country Tourist Visa",
    Description: "Electronic tourist visa for international visitors stopping over or holidaying in Dubai and Abu Dhabi.",
    HeroImage: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    Rating: 4.9,
    SuccessRate: 99,
    VisaTypes: [
      { Id: "uae-intl-30", Name: "30-Day Tourist Visa with COVID Insurance", ProcessingTime: "24 to 36 Hours", Fees: 89, Currency: "USD", Validity: "60 Days to enter", StayDuration: "30 Days", EntryType: "Single Entry" }
    ],
    DocumentsRequired: ["Passport scan with 6 months validity", "Passport photo"],
    Faqs: [
      { Question: "Is health insurance included?", Answer: "Yes, basic medical and emergency insurance approved by UAE immigration is included in the fee." }
    ]
  }
];

// -------------------------------------------------------------
// 5) RESTAURANTS (6 for wanderly, 6 for travelpro)
// -------------------------------------------------------------
const RESTAURANTS = [
  // wanderly 1
  {
    Id: "rest-rasoi-ghar-dubai",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Rasoi Ghar Restaurant Dubai",
    Cuisine: "100% Pure Vegetarian & Jain Gujarati/Rajasthani Thali",
    City: "Dubai",
    Country: "United Arab Emirates",
    PriceLevel: "₹₹ (Moderate)",
    Address: "Zainal Mohebi Plaza, Sheikh Khalifa Bin Zayed St, Karama, Dubai",
    OpeningHours: "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
    Phone: "+971 4 388 5711",
    Rating: 4.9,
    ReviewsCount: 420,
    Images: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: [
      "Unlimited Grand Royal Thali served in bronze katoris",
      "Daily changing menu with Dal Baati Churma, Gujarati Kadi, and Khichdi",
      "100% No Onion, No Garlic, No Root vegetables Jain counter",
      "Freshly baked Phulkas and hot Jalebi with Rabdi"
    ],
    Features: ["100% Pure Vegetarian", "Strict Jain Separation", "Free Valet Parking", "Family Seating & Kids Highchairs"],
    Reviews: [
      makeReview("Bhavik Doshi", "Ahmedabad, India", 5.0, "Tasted just like home in Gujarat", "Exceptional service by staff. They ensure every item served is strictly Jain compliant.")
    ]
  },
  // wanderly 2 (NEW)
  {
    Id: "rest-maharaja-bhog-dubai",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Maharaja Bhog Dubai",
    Cuisine: "Royal Vegetarian Feast & Unlimited Gujarati-Rajasthani Thali",
    City: "Dubai",
    Country: "United Arab Emirates",
    PriceLevel: "₹₹ (Moderate)",
    Address: "Hamsah A Building, Ansar Gallery, Al Karama, Dubai",
    OpeningHours: "12:00 PM – 3:30 PM, 7:00 PM – 11:30 PM",
    Phone: "+971 4 396 4999",
    Rating: 4.8,
    ReviewsCount: 380,
    Images: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Royal 30-item Thali", "Kesari Shrikhand", "Dal Baati Churma", "Paneer Lababdar", "Moong Dal Halwa"],
    Features: ["100% Pure Vegetarian", "Special Jain Thali", "Traditional Bronze Dinnerware", "Valet Parking"],
    Reviews: [
      makeReview("Rakesh Zaveri", "Surat, India", 4.9, "Royal treatment and endless food", "Staff kept serving hot puries and sweets until we couldn't eat another bite.")
    ]
  },
  // wanderly 3 (NEW)
  {
    Id: "rest-kailash-parbat-dubai",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Kailash Parbat Dubai",
    Cuisine: "Authentic Sindhi Specialties, Mumbai Chaat & Jain Dining",
    City: "Dubai",
    Country: "United Arab Emirates",
    PriceLevel: "₹₹ (Moderate)",
    Address: "Al Seef St, Bur Dubai & Dubai Marina, Dubai",
    OpeningHours: "11:00 AM – 11:30 PM",
    Phone: "+971 4 396 0663",
    Rating: 4.8,
    ReviewsCount: 350,
    Images: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Pani Puri with Mineral Water", "Sindhi Kadi Chawal", "Chole Bhature", "Sev Puri", "Kulfi Falooda"],
    Features: ["Pure Vegetarian", "Custom Jain Preparations", "Outdoor Seating Facing Creek", "Takeaway & Delivery"],
    Reviews: [
      makeReview("Nidhi Mehta", "Mumbai, India", 4.8, "Best chaat in Dubai", "Felt like being back in Mumbai. Crisp puris and fresh chutneys.")
    ]
  },
  // wanderly 4 (NEW)
  {
    Id: "rest-govindas-bangkok",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Govinda's Pure Vegetarian Bangkok",
    Cuisine: "100% Satvik & Jain Italian / North Indian Vegetarian",
    City: "Bangkok",
    Country: "Thailand",
    PriceLevel: "₹₹ (Moderate)",
    Address: "Sukhumvit Soi 22, Klongtoey, Bangkok",
    OpeningHours: "11:30 AM – 3:00 PM, 6:00 PM – 11:00 PM",
    Phone: "+66 2 663 4970",
    Rating: 4.9,
    ReviewsCount: 290,
    Images: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Wood-fired Jain Pizzas without onion/garlic", "Creamy Dal Makhani", "Homemade Eggless Gnocchi", "Paneer Tikka"],
    Features: ["100% Pure Vegetarian", "Eggless Kitchen", "Dedicated Jain Menu", "Walking Distance to Asok BTS"],
    Reviews: [
      makeReview("Manoj Sanghvi", "Rajkot, India", 5.0, "A savior for Jain travelers in Bangkok", "The wood fired pizza with Jain tomato sauce was fantastic.")
    ]
  },
  // wanderly 5 (NEW)
  {
    Id: "rest-shiv-sagar-dubai",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Shiv Sagar Dubai",
    Cuisine: "Iconic Mumbai Fast Food, Pav Bhaji & South Indian",
    City: "Dubai",
    Country: "United Arab Emirates",
    PriceLevel: "₹ (Budget-Friendly)",
    Address: "Park Regis Building, Karama, Dubai",
    OpeningHours: "08:00 AM – 11:30 PM",
    Phone: "+971 4 396 7080",
    Rating: 4.8,
    ReviewsCount: 410,
    Images: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Jain Special Pav Bhaji (Made with banana and tomato)", "Crisp Masala Dosa with Sambar", "Veg Triple Schezwan Fried Rice", "Falooda"],
    Features: ["Pure Veg", "Quick Service", "Breakfast Special Idli/Vada", "Jain Friendly"],
    Reviews: [
      makeReview("Ketan Shah", "Vadodara, India", 4.9, "Best Jain pav bhaji in UAE", "Tastes identical to Chowpatty Mumbai. Super fast service.")
    ]
  },
  // wanderly 6 (NEW)
  {
    Id: "rest-navratna-colombo",
    BrandId: "wanderly",
    IsDemo: true,
    Name: "Navratna Pure Vegetarian Colombo",
    Cuisine: "Fine Dining North & South Indian Jain Cuisine",
    City: "Colombo",
    Country: "Sri Lanka",
    PriceLevel: "₹₹ (Moderate)",
    Address: "Taj Samudra, Galle Face Centre Rd, Colombo",
    OpeningHours: "12:30 PM – 3:00 PM, 7:00 PM – 11:00 PM",
    Phone: "+94 11 244 6622",
    Rating: 4.9,
    ReviewsCount: 270,
    Images: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Shahi Paneer Jain Style", "Dum Biryani with Mint Raita", "Saffron Rasmalai", "South Indian Filter Coffee"],
    Features: ["Fine Dining", "Pure Veg Cert", "Ocean View Ambiance", "Private Dining Rooms"],
    Reviews: [
      makeReview("Pooja Parikh", "Ahmedabad, India", 5.0, "Luxury dining facing the ocean in Colombo", "The Jain curries were delicious and non-greasy.")
    ]
  },

  // travelpro 1
  {
    Id: "rest-locavore-bali",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Locavore NXT Ubud Bali",
    Cuisine: "Hyper-Local Contemporary Indonesian Gastronomy",
    City: "Bali",
    Country: "Indonesia",
    PriceLevel: "$$$$ (Fine Dining)",
    Address: "Jl. Dewisita No. 10, Ubud, Bali",
    OpeningHours: "6:00 PM – 11:00 PM (Tue - Sat)",
    Phone: "+62 361 977 733",
    Rating: 4.9,
    ReviewsCount: 380,
    Images: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: [
      "16-course modern Indonesian tasting menu celebrating indigenous farmers",
      "Heritage Balinese heirloom rice infused with galangal and coconut",
      "Fermented wild mountain berries with tropical cacao",
      "Natural wine and artisanal botanical cocktail pairing"
    ],
    Features: ["Asia's 50 Best Restaurants", "Zero-Waste Kitchen", "Open Kitchen Counter", "Reservation Required 3 Weeks in Advance"],
    Reviews: [
      makeReview("Liam Henderson", "Sydney, Australia", 5.0, "Mind-blowing culinary art", "Every course tells a story of an Indonesian island. Best dinner in Southeast Asia.")
    ]
  },
  // travelpro 2 (NEW)
  {
    Id: "rest-supanniga-bangkok",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Supanniga Eating Room Bangkok",
    Cuisine: "Chao Phraya Riverside Heritage Thai Recipes",
    City: "Bangkok",
    Country: "Thailand",
    PriceLevel: "$$ (Moderate)",
    Address: "392/25-26 Maha Rat Rd, Phra Borom Maha Ratchawang, Bangkok",
    OpeningHours: "11:30 AM – 10:00 PM",
    Phone: "+66 2 015 4224",
    Rating: 4.8,
    ReviewsCount: 320,
    Images: [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Grandmother's Massaman Curry with slow-cooked beef", "Crispy Catfish with green mango salad", "Pad Thai with river prawns", "Mango Sticky Rice"],
    Features: ["Wat Arun Sunset View", "Outdoor Riverside Deck", "Cocktail Bar", "Vegetarian Thai Options"],
    Reviews: [
      makeReview("Amelia Clark", "London, UK", 4.9, "Wat Arun view at sunset is breathtaking", "The Massaman curry was the best I've tasted in Bangkok.")
    ]
  },
  // travelpro 3 (NEW)
  {
    Id: "rest-candlenut-singapore",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Candlenut Singapore",
    Cuisine: "World's First Michelin-Starred Peranakan & Straits Kitchen",
    City: "Singapore",
    Country: "Singapore",
    PriceLevel: "$$$ (Upscale)",
    Address: "17A Dempsey Rd, Singapore 249676",
    OpeningHours: "12:00 PM – 3:00 PM, 6:00 PM – 10:00 PM",
    Phone: "+65 1800 304 2288",
    Rating: 4.9,
    ReviewsCount: 410,
    Images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Ayam Buah Keluak (black nut curry)", "Blue Swimmer Crab Curry with turmeric and galangal", "Kueh Salat dessert", "Westholme Wagyu Rendang"],
    Features: ["1 Michelin Star", "Lush Dempsey Hill Forest Setting", "Ah-ma-kase Tasting Menu", "Sommelier Wine List"],
    Reviews: [
      makeReview("Julian Wong", "Singapore", 5.0, "Peranakan cooking elevated to fine art", "Chef Malcolm Lee's Buah Keluak is unmatched anywhere.")
    ]
  },
  // travelpro 4 (NEW)
  {
    Id: "rest-narisawa-tokyo",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Narisawa Tokyo",
    Cuisine: "Innovative Satoyama Gastronomy & Japanese Forest Cuisine",
    City: "Tokyo",
    Country: "Japan",
    PriceLevel: "$$$$ (Fine Dining)",
    Address: "2 Chome-6-15 Minamiaoyama, Minato City, Tokyo",
    OpeningHours: "12:00 PM – 3:00 PM, 6:00 PM – 9:30 PM",
    Phone: "+81 3 5785 1790",
    Rating: 4.9,
    ReviewsCount: 450,
    Images: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["'Bread of the Forest' baked live at the table", "Satoyama Scenery seasonal soup", "Charcoal-grilled Kobe Beef", "Kiso cedarwood smoked cedar fish"],
    Features: ["2 Michelin Stars", "Sustainable Gastronomy Pioneer", "World's 50 Best Legend", "Japanese Sake Pairings"],
    Reviews: [
      makeReview("Frederic Laurent", "Geneva, Switzerland", 5.0, "An unforgettable sensory journey", "Chef Yoshihiro Narisawa brings the Japanese forest directly to the plate.")
    ]
  },
  // travelpro 5 (NEW)
  {
    Id: "rest-blue-elephant-phuket",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Blue Elephant Royal Thai Phuket",
    Cuisine: "Royal Thai Cuisine in Historic Sino-Portuguese Mansion",
    City: "Phuket",
    Country: "Thailand",
    PriceLevel: "$$$ (Upscale)",
    Address: "96 Krabi Road, Tambon Talat Nuea, Phuket Town",
    OpeningHours: "11:30 AM – 10:30 PM",
    Phone: "+66 76 354 355",
    Rating: 4.8,
    ReviewsCount: 360,
    Images: [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Royal Green Curry with chicken dumplings", "Black Pepper Crab Phuket style", "Tom Kha Gai in young coconut", "Crispy Duck with tamarind sauce"],
    Features: ["1903 Phra Pitak Chinprada Mansion", "Cooking School Onsite", "Lush Governor's Gardens", "Classic High Ceilings"],
    Reviews: [
      makeReview("Hannah Scott", "Auckland, New Zealand", 4.9, "Stunning mansion and exceptional food", "The history of the mansion and the presentation of dishes made it magical.")
    ]
  },
  // travelpro 6 (NEW)
  {
    Id: "rest-morning-glory-hoian",
    BrandId: "travelpro",
    IsDemo: true,
    Name: "Morning Glory Signature Hoi An & Da Nang",
    Cuisine: "Authentic Central Vietnamese Heritage Street Cuisine",
    City: "Da Nang",
    Country: "Vietnam",
    PriceLevel: "$$ (Moderate)",
    Address: "106 Nguyen Thai Hoc St, Old Town, Hoi An / Da Nang",
    OpeningHours: "10:00 AM – 10:00 PM",
    Phone: "+84 235 3241 555",
    Rating: 4.8,
    ReviewsCount: 390,
    Images: [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80"
    ],
    MenuHighlights: ["Cao Lau noodles with heritage smoked pork", "White Rose dumplings (Banh Bao Banh Vac)", "Crispy Banh Xeo pancakes with fresh herbs", "Lemongrass Chicken Claypot"],
    Features: ["Historic French-Colonial Shophouse", "Open Street Food Cooking Theater", "Vegetarian Buddhist Options", "Craft Local Beer"],
    Reviews: [
      makeReview("Lucia Rossi", "Milan, Italy", 4.9, "Best Cao Lau in all of Vietnam", "The open kitchen shows the noodles being freshly prepared. Incredible flavors.")
    ]
  }
];

fs.writeFileSync(path.resolve(__dirname, 'transfers.json'), JSON.stringify(TRANSFERS, null, 2));
fs.writeFileSync(path.resolve(__dirname, 'visas.json'), JSON.stringify(VISAS, null, 2));
fs.writeFileSync(path.resolve(__dirname, 'restaurants.json'), JSON.stringify(RESTAURANTS, null, 2));
console.log('TRANSFERS count:', TRANSFERS.length);
console.log('VISAS count:', VISAS.length);
console.log('RESTAURANTS count:', RESTAURANTS.length);

