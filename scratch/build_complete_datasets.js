const fs = require('fs');
const path = require('path');

// Helper to make sample review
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

// Helper to make vehicles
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
// TOURS (6 for wanderly, 6 for travelpro)
// -------------------------------------------------------------
const TOURS = [
  // wanderly 1
  {
    Id: "act-dubai-desert-safari",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Premium Evening Desert Safari with BBQ Dinner",
    Subtitle: "Dune bashing, camel ride, Tanoura show & 100% Pure Veg / Jain meal counter",
    City: "Dubai",
    Country: "United Arab Emirates",
    Duration: "6 Hours",
    Price: 2499,
    Currency: "INR",
    Category: "Desert Safari",
    Rating: 4.9,
    ReviewsCount: 420,
    MeetingPoint: "Pick-up from your Dubai hotel in 4x4 Land Cruiser",
    CancellationPolicy: "Free cancellation up to 24 hours prior to safari pickup time.",
    Images: [
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Thrilling 4x4 dune bashing in red Lahbab desert",
      "Sunset photography atop golden desert dunes",
      "Camel ride and traditional henna tattooing",
      "Live Tanoura dance and fire acrobatics show",
      "Dedicated Pure Veg & Jain buffet catering counter"
    ],
    Itinerary: [
      { TimeSlot: "15:00 - 15:30", Title: "Hotel Pick-up", Description: "Pick-up in luxury 4x4 air-conditioned vehicle from your hotel." },
      { TimeSlot: "16:15 - 17:15", Title: "Red Dune Bashing & Sandboarding", Description: "Adrenaline-pumping desert driving and sandboarding down slopes." },
      { TimeSlot: "17:30 - 18:00", Title: "Sunset Photo Stop & Camel Riding", Description: "Capture photos with desert falcons and short camel ride." },
      { TimeSlot: "18:30 - 21:00", Title: "Bedouin Camp & BBQ Dinner", Description: "Buffet dinner with vegetarian/Jain cuisine and live cultural shows." },
      { TimeSlot: "21:30 - 22:00", Title: "Hotel Return", Description: "Comfortable drop-off back at your hotel." }
    ],
    Inclusions: ["Hotel pickup and drop-off in 4x4", "Dune bashing (30 mins)", "Unlimited soft drinks and mineral water", "Buffet dinner with veg/Jain counters", "Cultural dance performances"],
    Exclusions: ["Quad biking / Dune buggy (optional rental)", "Alcoholic beverages"],
    Reviews: [
      makeReview("Pratik Doshi", "Surat, India", 5.0, "Best Jain meal arrangements in Dubai", "The driver was courteous and the Jain food at the camp was fresh and warm."),
      makeReview("Bhavin Shah", "Rajkot, India", 4.8, "Great experience for senior parents", "Family loved the sunset photos and comfortable 4x4 ride.")
    ]
  },
  // wanderly 2
  {
    Id: "act-burj-khalifa",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Burj Khalifa: At the Top (Levels 124 & 125)",
    Subtitle: "World's fastest double-deck elevator & 360-degree views of Dubai skyline",
    City: "Dubai",
    Country: "United Arab Emirates",
    Duration: "2 Hours",
    Price: 3850,
    Currency: "INR",
    Category: "City Landmark",
    Rating: 4.9,
    ReviewsCount: 890,
    MeetingPoint: "Dubai Mall Ground Floor, At the Top Ticket Counter",
    CancellationPolicy: "Free cancellation up to 48 hours in advance.",
    Images: [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Ride the high-speed elevator at 10 metres per second",
      "Panoramic views of Arabian Gulf and Dubai desert",
      "High-powered optical telescopes on outdoor observation terrace",
      "Interactive digital floor animation of Dubai's history"
    ],
    Itinerary: [
      { TimeSlot: "Flexible", Title: "Arrival at Dubai Mall Lower Ground", Description: "Present digital mobile voucher at At the Top ticketing entrance." },
      { TimeSlot: "Ascent", Title: "High-Speed Elevator", Description: "Experience the fastest elevator ride with multi-media projection." },
      { TimeSlot: "Observation", Title: "Levels 124 & 125 Sightseeing", Description: "Enjoy unobstructed 360-degree open-air city viewing." }
    ],
    Inclusions: ["Admission ticket to Levels 124 and 125", "Access to high-powered observation telescopes", "Complimentary Wi-Fi on viewing decks"],
    Exclusions: ["Level 148 Sky lounge access", "Hotel transfers"],
    Reviews: [
      makeReview("Ketan Parikh", "Vadodara, India", 5.0, "Spectacular sight from 450 meters up", "Visited during golden hour. Simply breathtaking.")
    ]
  },
  // wanderly 3
  {
    Id: "act-goa-catamaran",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Luxury Catamaran Cruise & Dolphin Safari",
    Subtitle: "Scenic coastal sail along Panaji waters with dolphin sightings and music",
    City: "Goa",
    Country: "India",
    Duration: "3 Hours",
    Price: 1850,
    Currency: "INR",
    Category: "Boat Cruise",
    Rating: 4.8,
    ReviewsCount: 240,
    MeetingPoint: "Captain of Ports Jetty, Panaji, Goa",
    CancellationPolicy: "Free cancellation up to 24 hours before sail.",
    Images: [
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Cruising past historic Aguada Fort and Miramar beach",
      "High probability wild dolphin watching in Mandovi bay",
      "Snacks, fresh coconut water, and Goan music on board",
      "Safe catamaran with certified life guards"
    ],
    Itinerary: [
      { TimeSlot: "09:30", Title: "Boarding at Panaji Jetty", Description: "Welcome drinks and safety briefing by marine crew." },
      { TimeSlot: "10:00 - 11:30", Title: "Dolphin Spotting & Coastal Sailing", Description: "Cruising into the Arabian sea where dolphins congregate." },
      { TimeSlot: "12:00", Title: "Return to Jetty", Description: "Disembarkation with memories and group photos." }
    ],
    Inclusions: ["3-Hour Catamaran sail", "Life jackets and safety equipment", "Light vegetarian snacks and bottled water"],
    Exclusions: ["Personal watersports (jet ski)", "Hotel pickup"],
    Reviews: [
      makeReview("Deepa Mehta", "Mumbai, India", 4.9, "Saw 6 dolphins close to our boat!", "Kids loved the music and safe catamaran design.")
    ]
  },
  // wanderly 4
  {
    Id: "act-udaipur-boat",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Royal Lake Pichola Private Boat Tour & Jagmandir Island",
    Subtitle: "Glide past the City Palace, Taj Lake Palace, and explore historical Jagmandir",
    City: "Udaipur",
    Country: "India",
    Duration: "2 Hours",
    Price: 1600,
    Currency: "INR",
    Category: "Heritage Excursion",
    Rating: 4.9,
    ReviewsCount: 310,
    MeetingPoint: "Rameshwar Ghat Jetty, City Palace, Udaipur",
    CancellationPolicy: "Free cancellation up to 24 hours prior to cruise.",
    Images: [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Private boat with royal cushions and shaded canopy",
      "Close-up views of City Palace marble facades from water",
      "30-minute stopover at Jagmandir Island Palace",
      "Live commentary on Mewar royal history by certified local guide"
    ],
    Itinerary: [
      { TimeSlot: "16:30", Title: "Boarding at Rameshwar Ghat", Description: "Life jacket fitting and boarding private royal boat." },
      { TimeSlot: "17:00", Title: "Lake Pichola Cruising", Description: "Scenic gliding around Taj Lake Palace during sunset." },
      { TimeSlot: "17:45", Title: "Jagmandir Island Visit", Description: "Walk the garden courtyards and marble elephant pavilions." },
      { TimeSlot: "18:30", Title: "Return Docking", Description: "Drop-off at City Palace ghat." }
    ],
    Inclusions: ["Private boat charter", "Jagmandir Island admission fee", "Life jackets and professional boat captain"],
    Exclusions: ["City Palace monument entry ticket", "Personal photography permits"],
    Reviews: [
      makeReview("Hitesh Vora", "Ahmedabad, India", 5.0, "Udaipur is truly the Venice of the East", "The sunset boat ride was the highlight of our Rajasthan holiday.")
    ]
  },
  // wanderly 5 (NEW)
  {
    Id: "tour-dubai-marina-dhow-cruise",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
    Subtitle: "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai with live Tanoura",
    City: "Dubai",
    Country: "United Arab Emirates",
    Duration: "2 Hours",
    Price: 1999,
    Currency: "INR",
    Category: "Dinner Cruise",
    Rating: 4.8,
    ReviewsCount: 390,
    MeetingPoint: "Dubai Marina Promenade, Pier 7 Yacht Club boarding counter",
    CancellationPolicy: "Free cancellation up to 12 hours prior to sailing.",
    Images: [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Gliding through illuminated Dubai Marina skyline and Ain Dubai",
      "Live Egyptian Tanoura dance and international ambient music",
      "Dedicated Pure Veg & Jain buffet catering counter",
      "Open-air upper deck panoramic photography terrace"
    ],
    Itinerary: [
      { TimeSlot: "20:00 - 20:30", Title: "Boarding & Welcome Drinks", Description: "Welcome Arabic coffee, dates, and chilled fruit juices." },
      { TimeSlot: "20:30 - 22:00", Title: "Marina Scenic Sail & Dinner", Description: "Buffet dining with live entertainment while sailing past Bluewaters Island." },
      { TimeSlot: "22:00 - 22:30", Title: "Return to Marina Pier", Description: "Disembarkation with souvenir photos and driver pickup." }
    ],
    Inclusions: ["2-hour cruising experience", "Buffet dinner with vegetarian/Jain counters", "Live Tanoura dance performance", "Complimentary mineral water and soft drinks"],
    Exclusions: ["Alcoholic beverages", "Personal souvenir purchases"],
    Reviews: [
      makeReview("Manish Somani", "Surat, India", 4.9, "Clean boat and pure vegetarian food", "Family had a wonderful relaxing evening on the water.")
    ]
  },
  // wanderly 6 (NEW)
  {
    Id: "tour-kerala-alleppey-houseboat",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Alleppey Backwaters Private Houseboat Day Cruise & Sadhya",
    Subtitle: "Glide along emerald canals, paddy fields, and tranquil lagoons with fresh vegetarian lunch",
    City: "Alleppey",
    Country: "India",
    Duration: "5 Hours",
    Price: 3200,
    Currency: "INR",
    Category: "Backwater Cruise",
    Rating: 4.9,
    ReviewsCount: 280,
    MeetingPoint: "Finishing Point Jetty, Punnamada, Alleppey",
    CancellationPolicy: "Free cancellation up to 24 hours prior to departure.",
    Images: [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Private traditional Kettuvallam wooden houseboat with crew",
      "Scenic cruise through Vembanad Lake and narrow palm-lined canals",
      "Authentic Kerala vegetarian Sadhya served on fresh banana leaf",
      "Village walk stopover to observe coir making and village life"
    ],
    Itinerary: [
      { TimeSlot: "11:00", Title: "Boarding & Welcome Coconut Water", Description: "Boarding at Punnamada jetty with tender coconut water." },
      { TimeSlot: "11:30 - 13:30", Title: "Backwater Scenic Cruise", Description: "Sailing through open lake and countryside channels." },
      { TimeSlot: "13:30 - 14:30", Title: "Traditional Kerala Lunch", Description: "Freshly prepared vegetarian meal by onboard chef." },
      { TimeSlot: "14:30 - 16:00", Title: "Canal Village Stop & Return", Description: "Short village stroll and return sail to jetty." }
    ],
    Inclusions: ["Exclusive private houseboat for your group", "Onboard chef and captain", "Traditional Kerala vegetarian lunch and afternoon tea", "All fuel and entry permits"],
    Exclusions: ["Transfers to Alleppey jetty", "Ayurvedic massage add-ons"],
    Reviews: [
      makeReview("Rashmi Shah", "Ahmedabad, India", 5.0, "Absolute peace and tranquility", "The houseboat crew made sure food had no onion or garlic upon our request.")
    ]
  },

  // travelpro 1
  {
    Id: "act-bali-nusa-penida",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Nusa Penida Island Speedboat Day Tour & Kelingking Cliff",
    Subtitle: "T-Rex cliff photography, Broken Beach, Angel's Billabong & Crystal Bay snorkel",
    City: "Bali",
    Country: "Indonesia",
    Duration: "9 Hours",
    Price: 65,
    Currency: "USD",
    Category: "Island Adventure",
    Rating: 4.9,
    ReviewsCount: 540,
    MeetingPoint: "Sanur Harbour Pier 2 or pick-up from Seminyak / Ubud hotel",
    CancellationPolicy: "Free cancellation up to 24 hours before tour start.",
    Images: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "High-speed return speedboat cruise between Sanur and Nusa Penida",
      "Iconic views of Kelingking 'T-Rex' coastal cliff",
      "Natural infinity pool at Angel's Billabong and Broken Beach rock arch",
      "Snorkeling in Crystal Bay with tropical reef fish and sea turtles"
    ],
    Itinerary: [
      { TimeSlot: "06:30 - 07:00", Title: "Hotel Pickup", Description: "Transfer to Sanur Harbour in comfortable private van." },
      { TimeSlot: "07:30 - 08:15", Title: "Speedboat Crossing", Description: "Scenic boat ride across Badung strait to Nusa Penida." },
      { TimeSlot: "09:00 - 12:30", Title: "Kelingking Beach & Broken Beach", Description: "Sightseeing with local private driver and photographer." },
      { TimeSlot: "13:00 - 15:30", Title: "Lunch & Crystal Bay Snorkel", Description: "Balinese lunch and reef snorkeling." },
      { TimeSlot: "16:30 - 17:30", Title: "Return Speedboat & Hotel Drop-off", Description: "Return to mainland Bali and hotel transfer." }
    ],
    Inclusions: ["Return speedboat tickets", "Private island transport with air-conditioning", "Snorkel gear and life jacket", "Buffet lunch with vegetarian options", "All island conservation fees"],
    Exclusions: ["Personal alcoholic drinks", "Gratuities for local guide"],
    Reviews: [
      makeReview("David Reynolds", "Melbourne, Australia", 5.0, "Spectacular viewpoints and smooth logistics", "Guide took awesome photos at Kelingking cliff.")
    ]
  },
  // travelpro 2
  {
    Id: "act-bangkok-cruise",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Chao Phraya Princess Luxury Buffet Dinner Cruise",
    Subtitle: "Glide past illuminated Wat Arun and the Grand Palace with live jazz band",
    City: "Bangkok",
    Country: "Thailand",
    Duration: "2.5 Hours",
    Price: 42,
    Currency: "USD",
    Category: "River Cruise",
    Rating: 4.8,
    ReviewsCount: 410,
    MeetingPoint: "ICONSIAM Pier 4, Charoen Nakhon Rd, Bangkok",
    CancellationPolicy: "Free cancellation up to 24 hours prior to cruise.",
    Images: [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Panoramic views of Wat Arun Temple of Dawn and Rama VIII Bridge lit up",
      "Sumptuous international and authentic Thai buffet dinner with seafood and veg options",
      "Live professional saxophonist and pop jazz singer on board",
      "Open-air upper deck with cooling river breeze"
    ],
    Itinerary: [
      { TimeSlot: "19:00", Title: "Check-in at ICONSIAM", Description: "Present e-ticket at cruise check-in counter at Pier 4." },
      { TimeSlot: "19:30", Title: "Boarding & Welcome Cocktail", Description: "Boarding with welcome drink and escort to reserved table." },
      { TimeSlot: "19:45 - 21:45", Title: "Dinner Cruise", Description: "Sailing past royal temples and bridges with live music." },
      { TimeSlot: "21:45", Title: "Disembarkation at ICONSIAM", Description: "Docking and return to shore." }
    ],
    Inclusions: ["2-Hour Chao Phraya cruise", "International & Thai buffet dinner", "Welcome fruit mocktail", "Live musical performances"],
    Exclusions: ["Hotel pickup and drop-off", "Bar drinks (beer, wine)"],
    Reviews: [
      makeReview("Sophie Martin", "Paris, France", 4.9, "Magical evening seeing Bangkok temples lit up", "The food variety was excellent and live music made it memorable.")
    ]
  },
  // travelpro 3
  {
    Id: "act-singapore-night-safari",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Singapore Night Safari Tram Adventure & Animal Presentation",
    Subtitle: "World's first nocturnal wildlife park with multi-sensory guided tram ride",
    City: "Singapore",
    Country: "Singapore",
    Duration: "3.5 Hours",
    Price: 55,
    Currency: "USD",
    Category: "Wildlife & Nature",
    Rating: 4.8,
    ReviewsCount: 670,
    MeetingPoint: "Mandai Wildlife Reserve, 80 Mandai Lake Rd, Singapore",
    CancellationPolicy: "Free cancellation up to 48 hours before reserved timeslot.",
    Images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "40-minute open-sided tram ride through 6 geographical night zones",
      "Observe over 900 nocturnal animals in natural rainforest habitats",
      "Creatures of the Night interactive educational presentation",
      "Walk the atmospheric fishing cat and leopard walking trails"
    ],
    Itinerary: [
      { TimeSlot: "19:15", Title: "Arrival at Mandai Reserve", Description: "Scan mobile barcode directly at park turnstiles." },
      { TimeSlot: "19:45 - 20:30", Title: "Night Tram Ride", Description: "Narrated tram ride through Himalayan foothills and Asian riverine forest." },
      { TimeSlot: "21:00 - 21:30", Title: "Creatures of the Night Show", Description: "Live demonstration highlighting natural talents of otters, civets, and owls." },
      { TimeSlot: "21:30 - 22:30", Title: "Night Walking Trails", Description: "Self-guided walk on illuminated rainforest boardwalks." }
    ],
    Inclusions: ["Admission ticket to Night Safari", "Unlimited guided tram rides", "Access to Creatures of the Night show"],
    Exclusions: ["Hotel pickup and drop-off", "Food and retail merchandise"],
    Reviews: [
      makeReview("Kenji Tanaka", "Tokyo, Japan", 4.8, "Remarkable preservation and animal care", "A must-visit for wildlife lovers in Singapore.")
    ]
  },
  // travelpro 4
  {
    Id: "act-tokyo-mt-fuji",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Mount Fuji 5th Station & Lake Kawaguchi Sightseeing Day Trip",
    Subtitle: "Panoramic mountain vistas, Oshino Hakkai spring ponds & Oishi Park views",
    City: "Tokyo",
    Country: "Japan",
    Duration: "10 Hours",
    Price: 95,
    Currency: "USD",
    Category: "Mountain Scenic",
    Rating: 4.9,
    ReviewsCount: 480,
    MeetingPoint: "Shinjuku Station West Exit, Mode Gakuen Cocoon Tower",
    CancellationPolicy: "Free cancellation up to 24 hours prior to departure.",
    Images: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Ascend Mount Fuji 5th Station at 2,300 meters above sea level",
      "Pure spring water ponds of UNESCO heritage Oshino Hakkai village",
      "Seasonal flower fields and Fuji reflection at Oishi Park Lake Kawaguchi",
      "Comfortable luxury coach with onboard Wi-Fi and bilingual guide"
    ],
    Itinerary: [
      { TimeSlot: "08:00", Title: "Departure from Shinjuku", Description: "Boarding luxury touring coach in central Tokyo." },
      { TimeSlot: "10:30 - 11:30", Title: "Fuji Subaru Line 5th Station", Description: "Walk the volcanic shrines and cloud-level souvenir shops." },
      { TimeSlot: "12:15 - 13:45", Title: "Oshino Hakkai Village & Lunch", Description: "Sample spring water and traditional Japanese soba/udon." },
      { TimeSlot: "14:15 - 15:30", Title: "Lake Kawaguchi & Oishi Park", Description: "Stunning lakeside photo stop facing the snow-capped peak." },
      { TimeSlot: "18:30", Title: "Return to Shinjuku", Description: "Drop-off at Shinjuku Station." }
    ],
    Inclusions: ["Round-trip luxury bus transport from Tokyo", "English and Japanese speaking tour guide", "Mount Fuji toll road fees", "Bottled Japanese green tea"],
    Exclusions: ["Lunch expenses", "Personal purchases"],
    Reviews: [
      makeReview("Liam O'Connor", "Dublin, Ireland", 5.0, "Perfect weather and crystal clear views of Fuji", "Guide Ken was knowledgeable and kept the tour running on time.")
    ]
  },
  // travelpro 5 (NEW)
  {
    Id: "tour-phuket-phi-phi-maya-catamaran",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Phi Phi Islands & Maya Bay Luxury Speed Catamaran with Snorkel",
    Subtitle: "Explore Maya Bay, Pileh Lagoon, Monkey Beach & Bamboo Island with naturalist guide",
    City: "Phuket",
    Country: "Thailand",
    Duration: "8 Hours",
    Price: 78,
    Currency: "USD",
    Category: "Island Excursion",
    Rating: 4.9,
    ReviewsCount: 460,
    MeetingPoint: "Royal Phuket Marina Pier 3 or direct hotel lobby pick-up",
    CancellationPolicy: "Free cancellation up to 24 hours before tour start.",
    Images: [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Cruising on twin-hull high speed catamaran with shaded lounge",
      "Step onto powdery white sands of Maya Bay ('The Beach')",
      "Swim in emerald waters of Pileh Lagoon surrounded by limestone cliffs",
      "Reef snorkeling with parrotfish, clownfish, and sea turtles at Bamboo Island"
    ],
    Itinerary: [
      { TimeSlot: "07:30 - 08:00", Title: "Hotel Pickup", Description: "Transfer to Royal Phuket Marina lounge with morning snacks." },
      { TimeSlot: "09:00 - 12:00", Title: "Maya Bay & Pileh Lagoon", Description: "Scenic cruising, swimming, and iconic beach photography." },
      { TimeSlot: "12:30 - 13:30", Title: "Beachside Buffet Lunch", Description: "Fresh Thai and international buffet at Phi Phi Don." },
      { TimeSlot: "14:00 - 15:30", Title: "Bamboo Island Snorkeling", Description: "Crystal clear water snorkeling and sunbathing." },
      { TimeSlot: "17:00", Title: "Return to Marina", Description: "Drop-off back at your Phuket resort." }
    ],
    Inclusions: ["Return hotel transfers", "National park entry fees ($12 value included)", "Quality snorkel gear and clean mouthpiece", "Lunch buffet and fresh tropical fruits"],
    Exclusions: ["Fins rental ($3 optional)", "Alcoholic drinks"],
    Reviews: [
      makeReview("Emma Watson", "London, UK", 5.0, "Pileh lagoon was paradise on earth", "Catamaran was smooth and didn't cause any seasickness.")
    ]
  },
  // travelpro 6 (NEW)
  {
    Id: "tour-danang-ba-na-golden-bridge",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Ba Na Hills Cable Car & Golden Giant Hands Bridge Private Tour",
    Subtitle: "World-record cable car ride, French Village, Fantasy Park, and sunrise views from the Golden Bridge",
    City: "Da Nang",
    Country: "Vietnam",
    Duration: "7 Hours",
    Price: 68,
    Currency: "USD",
    Category: "Mountain Scenic",
    Rating: 4.8,
    ReviewsCount: 310,
    MeetingPoint: "Pick-up from Da Nang city centre or Hoi An hotels",
    CancellationPolicy: "Free cancellation up to 24 hours prior to tour.",
    Images: [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    Highlights: [
      "Walk along the 150m-long Golden Bridge held by colossal stone hands",
      "Ride the Guinness World Record longest single-wire cable car system",
      "Explore the romantic French Village and Debay 1923 Wine Cellar",
      "Linh Ung Pagoda and panoramic coastal views of Da Nang bay"
    ],
    Itinerary: [
      { TimeSlot: "08:00", Title: "Hotel Pickup", Description: "Private air-conditioned car pickup from Da Nang or Hoi An." },
      { TimeSlot: "09:00 - 10:30", Title: "Cable Car & Golden Bridge", Description: "Gliding above mountain waterfalls to the Golden Bridge." },
      { TimeSlot: "11:00 - 13:00", Title: "French Village & Buffet Lunch", Description: "Lunch at Arapang Restaurant and exploring castle squares." },
      { TimeSlot: "13:30 - 15:00", Title: "Linh Ung Pagoda & Flower Gardens", Description: "Visiting 27m high Buddha statue and Le Jardin D'Amour." },
      { TimeSlot: "16:00", Title: "Return Transfer", Description: "Comfortable drive back to hotel." }
    ],
    Inclusions: ["Private round-trip hotel transfer", "All cable car and Ba Na Hills admission tickets", "International buffet lunch", "English-speaking private tour guide"],
    Exclusions: ["Wax museum admission ($4 optional)", "Personal souvenirs"],
    Reviews: [
      makeReview("Mark Evans", "Sydney, Australia", 4.9, "The bridge looks even better in person", "Cable car ride over the cloud forest was unforgettable.")
    ]
  }
];

console.log('Constructed TOURS count:', TOURS.length);
fs.writeFileSync(path.resolve(__dirname, 'tours.json'), JSON.stringify(TOURS, null, 2));

