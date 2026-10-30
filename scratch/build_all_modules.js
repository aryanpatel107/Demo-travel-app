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
// 2) PACKAGES (6 for wanderly, 6 for travelpro)
// -------------------------------------------------------------
const PACKAGES = [
  // wanderly 1
  {
    Id: "pkg-dubai-grand-delight",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Dubai Grand Delight: Stays, Desert Safari & Burj Khalifa",
    Subtitle: "5 Days / 4 Nights luxury holiday with private transfers, 4-Star stay, and Pure Veg & Jain dining care",
    DurationDays: 5,
    DurationNights: 4,
    Price: 34999,
    Currency: "INR",
    Badge: "Bestseller",
    Rating: 4.9,
    ReviewsCount: 310,
    Destinations: ["Dubai", "Abu Dhabi"],
    HotelsIncluded: ["Al Khoory Executive Hotel Dubai (4 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival in Dubai & Marina Dhow Cruise", Description: "Private transfer from Dubai International Airport (DXB). Check-in and evening luxury glass boat dinner cruise.", Meals: "Dinner (Pure Veg / Jain Buffet)", Hotel: "Al Khoory Executive Hotel" },
      { Day: 2, Title: "Dubai Half-Day City Tour & Burj Khalifa At the Top", Description: "Visit Dubai Frame, Jumeirah Mosque, and ascending Burj Khalifa 124th floor during sunset with Dubai Fountain show.", Meals: "Breakfast", Hotel: "Al Khoory Executive Hotel" },
      { Day: 3, Title: "Red Dune Evening Desert Safari with BBQ Dinner", Description: "Morning leisure for gold souk shopping. 15:00 4x4 Land Cruiser pickup for thrilling dune bashing and cultural shows.", Meals: "Breakfast, Dinner (Jain BBQ Buffet)", Hotel: "Al Khoory Executive Hotel" },
      { Day: 4, Title: "Abu Dhabi Day Tour: Grand Mosque & BAPS Hindu Mandir", Description: "Full-day excursion visiting Sheikh Zayed Grand Mosque, Louvre Abu Dhabi photo stop, and new BAPS Hindu Mandir.", Meals: "Breakfast, Lunch (Pure Veg)", Hotel: "Al Khoory Executive Hotel" },
      { Day: 5, Title: "Souvenir Shopping & Airport Departure", Description: "Breakfast at hotel, free time at Meena Bazaar or Mall of the Emirates, private transfer to DXB airport.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["4 Nights in 4-Star Al Khoory Executive Hotel", "Daily breakfast with Jain options", "Dubai Airport private return transfers in Toyota Previa", "Burj Khalifa 124/125th floor tickets", "4x4 Desert safari with BBQ dinner", "Abu Dhabi full day tour with guide", "All UAE VAT & Tourism Dirham fees"],
    Exclusions: ["International airfare", "Personal shopping expenses"],
    DepartureDates: ["Every Friday & Sunday throughout 2026"],
    Terms: ["Free cancellation up to 7 days before departure", "Passports must have 6 months validity from date of travel"],
    Reviews: [
      makeReview("Sanjay Kothari", "Surat, India", 5.0, "Flawless arrangements by GujjuTours team", "Pure vegetarian food was readily available everywhere, and our driver was always on time.")
    ]
  },
  // wanderly 2
  {
    Id: "pkg-kashmir-paradise",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam Family Holiday",
    Subtitle: "6 Days / 5 Nights luxury Dal Lake houseboat, Gondola cable car ride & saffron valley trail",
    DurationDays: 6,
    DurationNights: 5,
    Price: 26500,
    Currency: "INR",
    Badge: "Nature Scenic",
    Rating: 4.9,
    ReviewsCount: 240,
    Destinations: ["Srinagar", "Gulmarg", "Pahalgam"],
    HotelsIncluded: ["WelcomHeritage Gurkha Houseboat Dal Lake (1 Night)", "The Vintage Gulmarg (2 Nights)", "Pine N Peak Pahalgam (2 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Srinagar & Shikara Ride on Dal Lake", Description: "Pick-up from Srinagar airport, check-in to heritage cedarwood houseboat. 1-hour sunset Shikara ride.", Meals: "Dinner (Pure Veg Kashmiri Dum Aloo)", Hotel: "Gurkha Houseboat Srinagar" },
      { Day: 2, Title: "Srinagar Mughal Gardens to Gulmarg Meadow of Flowers", Description: "Visit Shalimar and Nishat Bagh, drive to Gulmarg through apple orchards and pine slopes.", Meals: "Breakfast, Dinner", Hotel: "The Vintage Gulmarg" },
      { Day: 3, Title: "Gulmarg Gondola Ride Phase 1 & 2 (Apharwat Peak)", Description: "Ascend to 13,780 ft on world's second-highest cable car. Snow activities and photography.", Meals: "Breakfast, Dinner", Hotel: "The Vintage Gulmarg" },
      { Day: 4, Title: "Gulmarg to Pahalgam Valley of Shepherds", Description: "Scenic drive via Pampore saffron fields and Awantipora ruins to Lidder River valley.", Meals: "Breakfast, Dinner", Hotel: "Pine N Peak Pahalgam" },
      { Day: 5, Title: "Betaab Valley, Aru Valley & Baisaran 'Mini Switzerland'", Description: "Pony trek and local sightseeing through pine meadows with snow-capped mountain backdrop.", Meals: "Breakfast, Dinner", Hotel: "Pine N Peak Pahalgam" },
      { Day: 6, Title: "Pahalgam to Srinagar Airport Departure", Description: "Drive back to Srinagar airport with stop for authentic dry fruits and Kashmiri kahwa.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["5 Nights luxury accommodation", "Daily breakfast and dinner (100% vegetarian / Jain friendly)", "Private Innova Crysta for all 6 days", "Gondola Phase 1 & 2 tickets included", "1-Hour Shikara ride on Dal Lake"],
    Exclusions: ["Pony riding charges in Baisaran", "Chain vehicle charges in winter if required"],
    DepartureDates: ["Every Monday & Saturday"],
    Terms: ["Free cancellation up to 10 days before tour start", "Thermal clothing recommended from October to March"],
    Reviews: [
      makeReview("Nilesh Gandhi", "Ahmedabad, India", 5.0, "A dream holiday for my family", "Gulmarg snow was incredible, and food was customized to our Gujarati tastes.")
    ]
  },
  // wanderly 3 (NEW)
  {
    Id: "pkg-kerala-backwaters-serenity",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Kerala Backwaters & Hill Serenity: Munnar, Thekkady & Alleppey",
    Subtitle: "5 Days / 4 Nights tea plantation walks, wildlife sanctuary, and luxury houseboat stay with Jain meals",
    DurationDays: 5,
    DurationNights: 4,
    Price: 22999,
    Currency: "INR",
    Badge: "Nature Escape",
    Rating: 4.9,
    ReviewsCount: 220,
    Destinations: ["Munnar", "Thekkady", "Alleppey", "Kochi"],
    HotelsIncluded: ["Fragrant Nature Munnar (2 Nights)", "Elephant Court Thekkady (1 Night)", "Lakes & Lagoons Houseboat Alleppey (1 Night)"],
    Images: [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Cochin to Munnar: Waterfalls & Tea Hills", Description: "Pick-up from Cochin Airport. Stop at Cheeyappara waterfalls and drive into rolling mist-covered tea slopes.", Meals: "Dinner", Hotel: "Fragrant Nature Munnar" },
      { Day: 2, Title: "Munnar Sightseeing: Eravikulam & Tea Museum", Description: "Spot endangered Nilgiri Tahr at Eravikulam National Park and explore KDHP tea factory history.", Meals: "Breakfast, Dinner", Hotel: "Fragrant Nature Munnar" },
      { Day: 3, Title: "Munnar to Thekkady Spice Plantations", Description: "Scenic drive through Western Ghats. Evening spice plantation tour and Kathakali cultural show.", Meals: "Breakfast, Dinner", Hotel: "Elephant Court Thekkady" },
      { Day: 4, Title: "Thekkady to Alleppey Houseboat Check-in", Description: "Boarding private luxury houseboat in Alleppey. Sailing along emerald backwaters and palm channels.", Meals: "Breakfast, Lunch, Dinner (Fresh Kerala Sadhya)", Hotel: "Lakes & Lagoons Houseboat" },
      { Day: 5, Title: "Alleppey to Cochin Airport Drop-off", Description: "Morning cruise and disembarkation after breakfast. Transfer to Cochin Airport with Kochi Fort stroll.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["4 Nights stays including private 1-bedroom AC houseboat", "Daily breakfast & dinner + full board on houseboat", "Dedicated AC private sedan for all transfers & sightseeing", "All state road taxes, parking, and driver allowances"],
    Exclusions: ["Spice plantation entry ticket (₹150)", "Ayurvedic spa treatments"],
    DepartureDates: ["Daily departures throughout 2026"],
    Terms: ["Free cancellation up to 7 days prior to arrival", "No hidden charges"],
    Reviews: [
      makeReview("Bhavna Zaveri", "Rajkot, India", 5.0, "Wonderful green Kerala experience", "Houseboat cook prepared very tasty Jain meals for our family.")
    ]
  },
  // wanderly 4 (NEW)
  {
    Id: "pkg-royal-rajasthan",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Royal Rajasthan Heritage: Jaipur, Jodhpur & Udaipur Palace Trail",
    Subtitle: "6 Days / 5 Nights royal palace suites, sunset camel ride, and authentic Rajasthani vegetarian hospitality",
    DurationDays: 6,
    DurationNights: 5,
    Price: 28500,
    Currency: "INR",
    Badge: "Heritage Classic",
    Rating: 4.9,
    ReviewsCount: 195,
    Destinations: ["Jaipur", "Jodhpur", "Udaipur"],
    HotelsIncluded: ["ITC Rajputana Jaipur (2 Nights)", "Ajit Bhawan Palace Jodhpur (1 Night)", "The Oberoi Udaivilas (2 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Jaipur: The Pink City", Description: "Welcome to Jaipur. Check-in to palace hotel. Evening visit to Birla Temple and Chokhi Dhani vegetarian cultural village.", Meals: "Dinner (Rajasthani Thali)", Hotel: "ITC Rajputana Jaipur" },
      { Day: 2, Title: "Amer Fort & Jaipur Royal Palaces", Description: "Morning jeep ride to Amer Fort, photo stop at Hawa Mahal, and guided tour of City Palace & Jantar Mantar.", Meals: "Breakfast", Hotel: "ITC Rajputana Jaipur" },
      { Day: 3, Title: "Jaipur to Jodhpur via Pushkar Brahma Temple", Description: "Drive to the Blue City with stop at holy Pushkar Lake and only Brahma Temple in India. Sunset view of Mehrangarh.", Meals: "Breakfast, Dinner", Hotel: "Ajit Bhawan Jodhpur" },
      { Day: 4, Title: "Mehrangarh Fort to Udaipur City of Lakes", Description: "Explore Mehrangarh Fort and Jaswant Thada, drive to Udaipur via intricate marble Ranakpur Jain Temple.", Meals: "Breakfast, Dinner", Hotel: "The Oberoi Udaivilas" },
      { Day: 5, Title: "Udaipur City Palace & Lake Pichola Boat Cruise", Description: "Visit City Palace museum, Saheliyon Ki Bari, and sunset royal boat ride on Lake Pichola.", Meals: "Breakfast", Hotel: "The Oberoi Udaivilas" },
      { Day: 6, Title: "Udaipur Airport Departure", Description: "Breakfast at hotel and private transfer to Maharana Pratap Airport (UDR).", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["5 Nights heritage palace hotel stays", "Daily breakfast and 3 royal dinners", "Private chauffeur-driven Innova Crysta throughout", "Lake Pichola boat cruise tickets", "Certified English/Hindi monument guides"],
    Exclusions: ["Monument camera fees", "Personal shopping"],
    DepartureDates: ["Every Thursday and Saturday"],
    Terms: ["Free cancellation up to 10 days before travel", "Full refund guaranteed"],
    Reviews: [
      makeReview("Vikram Sanghavi", "Mumbai, India", 5.0, "Outstanding palaces and seamless service", "Ranakpur Jain temple stop was breathtaking.")
    ]
  },
  // wanderly 5 (NEW)
  {
    Id: "pkg-singapore-malaysia-twin",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Singapore & Kuala Lumpur Family Explorer",
    Subtitle: "6 Days / 5 Nights Universal Studios, Gardens by the Bay, Genting Cable Car, and Indian vegetarian dining",
    DurationDays: 6,
    DurationNights: 5,
    Price: 52999,
    Currency: "INR",
    Badge: "Family Favorite",
    Rating: 4.8,
    ReviewsCount: 275,
    Destinations: ["Singapore", "Kuala Lumpur", "Genting Highlands"],
    HotelsIncluded: ["Orchard Hotel Singapore (3 Nights)", "EQ Kuala Lumpur (2 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Singapore & Night Safari", Description: "Arrival at Changi Airport. Evening tram ride and Creatures of the Night show at Night Safari.", Meals: "Dinner (Indian Veg)", Hotel: "Orchard Hotel Singapore" },
      { Day: 2, Title: "Universal Studios Sentosa Island", Description: "Full day thrilling rides at Universal Studios including Transformers 3D and Battlestar Galactica.", Meals: "Breakfast", Hotel: "Orchard Hotel Singapore" },
      { Day: 3, Title: "Gardens by the Bay & Marina Bay Sands SkyPark", Description: "Visit Flower Dome, Cloud Forest waterfall, and 57th floor Marina Bay observation deck.", Meals: "Breakfast", Hotel: "Orchard Hotel Singapore" },
      { Day: 4, Title: "Singapore to Kuala Lumpur & Petronas Towers", Description: "Luxury executive coach transfer to Kuala Lumpur. Evening photo stop at illuminated Petronas Twin Towers.", Meals: "Breakfast, Dinner", Hotel: "EQ Kuala Lumpur" },
      { Day: 5, Title: "Batu Caves & Genting Highlands Cable Car", Description: "Climb Lord Murugan steps at Batu Caves and ride Awana SkyWay glass-floor gondola into Genting.", Meals: "Breakfast", Hotel: "EQ Kuala Lumpur" },
      { Day: 6, Title: "KLIA Airport Departure", Description: "Breakfast at hotel and private transfer to Kuala Lumpur International Airport.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["3 Nights 4-Star Singapore + 2 Nights 5-Star KL", "Daily breakfast + 2 Indian dinners", "Universal Studios 1-Day Pass", "Night Safari admission & tram", "Gardens by the Bay conservatories tickets", "Inter-city executive coach transfer"],
    Exclusions: ["Malaysia tourism tax (MYR 10/night)", "Air tickets"],
    DepartureDates: ["Every Wednesday & Sunday"],
    Terms: ["Valid passport with 6 months validity", "Singapore & Malaysia tourist eVisas arranged by GujjuTours"],
    Reviews: [
      makeReview("Alok Shah", "Vadodara, India", 4.9, "Children loved Universal and Genting", "Pure veg Indian restaurants were arranged near our hotels.")
    ]
  },
  // wanderly 6 (NEW)
  {
    Id: "pkg-bali-tropical-jain",
    BrandId: "wanderly",
    IsDemo: true,
    Title: "Bali Tropical Delight with Guaranteed Pure Veg & Jain Dining",
    Subtitle: "5 Days / 4 Nights Ubud private pool villa, Kintamani volcano, Tanah Lot sunset, and daily Jain meals",
    DurationDays: 5,
    DurationNights: 4,
    Price: 39999,
    Currency: "INR",
    Badge: "Jain Friendly",
    Rating: 4.9,
    ReviewsCount: 310,
    Destinations: ["Ubud", "Seminyak", "Kintamani"],
    HotelsIncluded: ["The Kayon Jungle Resort Ubud (2 Nights)", "W Bali Seminyak (2 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Bali & Ubud Private Villa Check-in", Description: "Warm Balinese flower garland welcome at DPS airport. Private transfer to luxury pool villa in Ubud valley.", Meals: "Dinner (Indian Veg / Jain)", Hotel: "The Kayon Jungle Resort" },
      { Day: 2, Title: "Kintamani Volcano, Coffee Plantation & Rice Terrace", Description: "Scenic view of Mount Batur active volcano and Tegalalang rice terraces with Bali swing experience.", Meals: "Breakfast, Lunch (Jain Thali), Dinner", Hotel: "The Kayon Jungle Resort" },
      { Day: 3, Title: "Ubud Monkey Forest to Seminyak Beach Resort", Description: "Visit sacred monkey sanctuary and transfer to vibrant Seminyak beachside luxury resort.", Meals: "Breakfast, Dinner", Hotel: "W Bali Seminyak" },
      { Day: 4, Title: "Water sports & Tanah Lot Sunset Ocean Temple", Description: "Banana boat and jet ski at Tanjung Benoa followed by sunset at dramatic Tanah Lot sea temple.", Meals: "Breakfast, Dinner", Hotel: "W Bali Seminyak" },
      { Day: 5, Title: "Souvenir Shopping & Airport Departure", Description: "Krisna Oleh Oleh handicraft shopping and private transfer to Denpasar Airport.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["4 Nights in luxury 5-star pool villas & resorts", "Daily breakfast + 4 Indian vegetarian/Jain dinners", "Private air-conditioned vehicle with English-speaking Balinese chauffeur", "All temple entry tickets & sarong rentals", "Complimentary 1-hour Balinese massage for couple"],
    Exclusions: ["Personal shopping", "Flight tickets"],
    DepartureDates: ["Daily departures throughout the year"],
    Terms: ["Free cancellation up to 14 days before arrival"],
    Reviews: [
      makeReview("Mehul Parekh", "Surat, India", 5.0, "First trip to Bali and was worried about food", "GujjuTours arranged warm Jain meals at every stop. Unbelievable service!")
    ]
  },

  // travelpro 1
  {
    Id: "pkg-bali-island-explorer",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Bali & Nusa Penida: Island Explorer & Cliffside Villas",
    Subtitle: "6 Days / 5 Nights boutique jungle hideaway in Ubud & cliffside luxury villa in Uluwatu",
    DurationDays: 6,
    DurationNights: 5,
    Price: 580,
    Currency: "USD",
    Badge: "Curated Boutique",
    Rating: 4.9,
    ReviewsCount: 280,
    Destinations: ["Ubud", "Nusa Penida", "Uluwatu"],
    HotelsIncluded: ["AYANA Resort & Spa Bali (3 Nights)", "Capella Ubud Rainforest Villa (2 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival DPS & Ubud Rainforest Sanctuary", Description: "Private airport VIP transfer to Capella Ubud jungle retreat with private saltwater plunge pool.", Meals: "Welcome Drinks & Canapes", Hotel: "Capella Ubud" },
      { Day: 2, Title: "Sunrise Yoga, Organic Farm Lunch & Waterfalls", Description: "Morning yoga overlooking Wos River, organic garden farm tour, and private swim at Tibumana waterfall.", Meals: "Breakfast, Farm Lunch", Hotel: "Capella Ubud" },
      { Day: 3, Title: "Nusa Penida Island Private Speedboat Charter", Description: "Cruise across to Nusa Penida. Visit Kelingking Beach, Angel's Billabong, and manta ray snorkeling.", Meals: "Breakfast, Beach Picnic", Hotel: "AYANA Resort Bali" },
      { Day: 4, Title: "Uluwatu Clifftop Temple & Kecak Sunset Fire Dance", Description: "Explore 70-meter limestone clifftop temple and watch hypnotic Kecak dance as sun dips into Indian Ocean.", Meals: "Breakfast", Hotel: "AYANA Resort Bali" },
      { Day: 5, Title: "Rock Bar Sunset Experience & Thalasso Spa", Description: "Complimentary access to Aquatonic seawater therapy pool and reserved cliffside sunset table at Rock Bar.", Meals: "Breakfast, Seafood Dinner", Hotel: "AYANA Resort Bali" },
      { Day: 6, Title: "Depart Bali", Description: "Late checkout assistance and luxury private transfer to Denpasar Ngurah Rai Airport.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["5 Nights in luxury 5-star handpicked boutique properties", "Daily artisan breakfasts", "Private luxury vehicle & English-speaking destination specialist", "Private Nusa Penida speedboat tour with snorkel gear", "Rock Bar VIP entrance and drink vouchers"],
    Exclusions: ["International flights", "Personal expenditures"],
    DepartureDates: ["Flexible departure any day"],
    Terms: ["100% refund up to 14 days before departure"],
    Reviews: [
      makeReview("Jessica Miller", "San Francisco, USA", 5.0, "Absolute peak luxury experience", "Capella Ubud was enchanting and the private boat to Nusa Penida was first class.")
    ]
  },
  // travelpro 2
  {
    Id: "pkg-japan-golden-route",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Tokyo & Kyoto: Imperial Heritage & Bullet Train Odyssey",
    Subtitle: "7 Days / 6 Nights luxury boutique ryokan stays, Shinkansen bullet train & tea ceremony",
    DurationDays: 7,
    DurationNights: 6,
    Price: 1150,
    Currency: "USD",
    Badge: "Signature Journey",
    Rating: 4.9,
    ReviewsCount: 340,
    Destinations: ["Tokyo", "Mount Fuji", "Kyoto"],
    HotelsIncluded: ["Aman Tokyo (3 Nights)", "Hoshinoya Kyoto Riverside Ryokan (3 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrive Tokyo & Aman Welcome", Description: "Private transfer from Haneda/Narita airport. Check-in to Aman Tokyo overlooking Imperial Palace gardens.", Meals: "Welcome Tea", Hotel: "Aman Tokyo" },
      { Day: 2, Title: "Tokyo Old & New: Asakusa & Shibuya Sky", Description: "Guided morning stroll at Senso-ji Temple and Nakamise, followed by sunset views at Shibuya Sky rooftop.", Meals: "Breakfast", Hotel: "Aman Tokyo" },
      { Day: 3, Title: "Mount Fuji Private Day Excursion", Description: "Private luxury chauffeur drive to Lake Kawaguchi and Chureito Pagoda for iconic Fuji photography.", Meals: "Breakfast, Kaiseki Lunch", Hotel: "Aman Tokyo" },
      { Day: 4, Title: "Shinkansen Bullet Train to Kyoto & Ryokan Arrival", Description: "Ride Nozomi Shinkansen in Green Car (1st Class) reaching Kyoto in 2 hours. Traditional boat transfer to Hoshinoya.", Meals: "Breakfast, Multi-Course Kaiseki Dinner", Hotel: "Hoshinoya Kyoto" },
      { Day: 5, Title: "Arashiyama Bamboo Grove & Golden Pavilion (Kinkaku-ji)", Description: "Private early morning access to bamboo paths before crowds, Tenryu-ji zen temple, and Kinkaku-ji.", Meals: "Breakfast, Dinner", Hotel: "Hoshinoya Kyoto" },
      { Day: 6, Title: "Fushimi Inari Torii Gates & Authentic Tea Ceremony", Description: "Hike through thousands of vermilion shrine gates followed by private matcha ceremony in 300-year-old teahouse.", Meals: "Breakfast, Dinner", Hotel: "Hoshinoya Kyoto" },
      { Day: 7, Title: "Depart Osaka / Tokyo", Description: "Private transfer to Osaka Kansai Airport (KIX) or return Shinkansen to Tokyo.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["6 Nights luxury 5-star accommodation", "Daily breakfast + 3 Michelin-grade Kaiseki dinners", "First Class Shinkansen Green Car tickets", "Licensed English-speaking private cultural guides in Tokyo and Kyoto", "Luggage forward service between Tokyo and Kyoto"],
    Exclusions: ["International flights", "Personal purchases"],
    DepartureDates: ["Departures weekly on Tuesdays and Fridays"],
    Terms: ["Free cancellation up to 21 days before departure"],
    Reviews: [
      makeReview("Alexander Wright", "New York, USA", 5.0, "Flawless execution throughout Japan", "Luggage forwarding was magical and Hoshinoya Kyoto was heaven on earth.")
    ]
  },
  // travelpro 3 (NEW)
  {
    Id: "pkg-thailand-twin-cities",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Bangkok & Phuket Tropical Highlights",
    Subtitle: "6 Days / 5 Nights boutique stays, private longtail canal tour, and Phi Phi luxury catamaran cruise",
    DurationDays: 6,
    DurationNights: 5,
    Price: 620,
    Currency: "USD",
    Badge: "Bestseller",
    Rating: 4.8,
    ReviewsCount: 230,
    Destinations: ["Bangkok", "Phuket"],
    HotelsIncluded: ["The Standard, Bangkok Mahanakhon (2 Nights)", "COMO Point Yamu Phuket (3 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Bangkok & Chao Phraya Sunset Cruise", Description: "Private VIP transfer from BKK airport. Evening Chao Phraya luxury sunset cruise.", Meals: "Dinner", Hotel: "The Standard Bangkok" },
      { Day: 2, Title: "Grand Palace & Thonburi Canal Longtail Boat", Description: "Private morning tour of Emerald Buddha Temple and private wooden longtail boat through historic canals.", Meals: "Breakfast", Hotel: "The Standard Bangkok" },
      { Day: 3, Title: "Fly to Phuket & Clifftop Resort Check-in", Description: "Domestic flight to Phuket. Private transfer to COMO Point Yamu overlooking Phang Nga Bay.", Meals: "Breakfast", Hotel: "COMO Point Yamu Phuket" },
      { Day: 4, Title: "Phi Phi Islands & Maya Bay Speed Catamaran", Description: "Full day island excursion with reef snorkeling, Pileh Lagoon swimming, and beach buffet.", Meals: "Breakfast, Lunch", Hotel: "COMO Point Yamu Phuket" },
      { Day: 5, Title: "Phuket Old Town Culture & Spa Relaxation", Description: "Sino-Portuguese heritage shophouse walk, street food tasting, and signature 90-min Thai spa treatment.", Meals: "Breakfast", Hotel: "COMO Point Yamu Phuket" },
      { Day: 6, Title: "Depart Phuket", Description: "Private transfer to Phuket International Airport (HKT).", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["5 Nights 5-Star luxury accommodations", "Daily buffet breakfast", "Private airport transfers in both cities", "Domestic flight Bangkok to Phuket included", "Full-day Phi Phi Islands catamaran charter with lunch"],
    Exclusions: ["International flights", "Alcoholic beverages"],
    DepartureDates: ["Daily departures throughout 2026"],
    Terms: ["Free cancellation up to 14 days before departure"],
    Reviews: [
      makeReview("Claire Dupont", "Brussels, Belgium", 4.9, "Best of city and tropical beach", "The Standard hotel design was incredible and COMO Phuket view was unforgettable.")
    ]
  },
  // travelpro 4 (NEW)
  {
    Id: "pkg-singapore-sentosa-luxury",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Singapore & Sentosa Island Luxury Discovery",
    Subtitle: "4 Days / 3 Nights Marina Bay Sands suite, private yacht charter to Southern Islands, and Michelin dining",
    DurationDays: 4,
    DurationNights: 3,
    Price: 690,
    Currency: "USD",
    Badge: "Luxury Curated",
    Rating: 4.9,
    ReviewsCount: 175,
    Destinations: ["Singapore", "Sentosa Island"],
    HotelsIncluded: ["Marina Bay Sands (3 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Singapore & Infinity Pool Sunset", Description: "Changi Airport VIP lounge meet & greet with Mercedes transfer. Check-in to Sands Premier Suite and 57th floor pool swim.", Meals: "Welcome Cocktail", Hotel: "Marina Bay Sands" },
      { Day: 2, Title: "Gardens by the Bay & Private Sunset Yacht Charter", Description: "Morning Cloud Forest tour. 16:30 private 40ft catamaran cruise around Lazarus and St John islands with champagne.", Meals: "Breakfast, Sunset Canapes", Hotel: "Marina Bay Sands" },
      { Day: 3, Title: "Sentosa S.E.A. Aquarium & Michelin Dining at Candlenut", Description: "Explore Sentosa marine habitats followed by an extraordinary dinner at 1-Michelin-star Candlenut.", Meals: "Breakfast, Dinner (Michelin)", Hotel: "Marina Bay Sands" },
      { Day: 4, Title: "Jewel Changi & Departure", Description: "Private transfer to Changi Jewel with Vortex indoor waterfall fast-track access.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["3 Nights in Marina Bay Sands Premier Suite", "Daily champagne breakfast at Spago", "Private 4-hour yacht charter with crew and refreshments", "Airport Mercedes S-Class round-trip transfers", "All attraction admissions"],
    Exclusions: ["Personal shopping", "Gratuities"],
    DepartureDates: ["Daily departures year round"],
    Terms: ["Free cancellation up to 7 days before departure"],
    Reviews: [
      makeReview("Thomas Becker", "Frankfurt, Germany", 5.0, "Spectacular stay in Singapore", "Infinity pool is iconic and the private yacht cruise was top tier.")
    ]
  },
  // travelpro 5 (NEW)
  {
    Id: "pkg-vietnam-wonders",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Vietnam Wonders: Hanoi, Ha Long Bay & Da Nang",
    Subtitle: "7 Days / 6 Nights overnight luxury junk cruise, Ba Na Hills Golden Bridge, and Hoi An lantern tour",
    DurationDays: 7,
    DurationNights: 6,
    Price: 780,
    Currency: "USD",
    Badge: "Top Choice",
    Rating: 4.9,
    ReviewsCount: 260,
    Destinations: ["Hanoi", "Ha Long Bay", "Da Nang", "Hoi An"],
    HotelsIncluded: ["Sofitel Legend Metropole Hanoi (2 Nights)", "Paradise Grand Cruise Ha Long Bay (1 Night)", "InterContinental Danang Sun Peninsula (3 Nights)"],
    Images: [
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrival Hanoi: French Quarter Walk", Description: "Private transfer from Noi Bai airport to colonial icon Sofitel Metropole. Evening street food walk with local foodie guide.", Meals: "Street Food Dinner", Hotel: "Sofitel Metropole Hanoi" },
      { Day: 2, Title: "Ha Long Bay Luxury Cruise Embarkation", Description: "Limousine transfer to Ha Long Bay. Board 5-star cruiser, kayak through limestone caves and watch sunset over emerald sea.", Meals: "Breakfast, Lunch, Seafood Banquet Dinner", Hotel: "Paradise Grand Cruise" },
      { Day: 3, Title: "Sunrise Tai Chi & Fly to Da Nang", Description: "Morning Tai Chi on sundeck, visit Dark & Bright cave, disembark and fly to Da Nang. Check in to InterContinental resort.", Meals: "Brunch", Hotel: "InterContinental Danang" },
      { Day: 4, Title: "Ba Na Hills & Golden Giant Hands Bridge", Description: "Ride cable car above misty peaks to walk the Golden Bridge. Explore French castle village.", Meals: "Breakfast, Buffet Lunch", Hotel: "InterContinental Danang" },
      { Day: 5, Title: "Hoi An Ancient Lantern Town & Cooking Class", Description: "Afternoon basket boat ride in coconut forest and evening walking tour of lantern-lit UNESCO old town.", Meals: "Breakfast, Cooking Class Dinner", Hotel: "InterContinental Danang" },
      { Day: 6, Title: "Day at Leisure on Private Beach", Description: "Full day relaxation at Monkey Bay private beach or Mi Sol spa.", Meals: "Breakfast", Hotel: "InterContinental Danang" },
      { Day: 7, Title: "Depart Da Nang", Description: "Private transfer to Da Nang International Airport (DAD).", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["6 Nights luxury accommodations including 5-star Ha Long cruise", "Daily breakfast + 5 gourmet meals", "Domestic flight Hanoi to Da Nang included", "All private guided tours and entry fees", "Limousine transfers throughout"],
    Exclusions: ["International airfare", "Visa fees ($25 USD)"],
    DepartureDates: ["Every Monday and Thursday"],
    Terms: ["Free cancellation up to 14 days prior to travel"],
    Reviews: [
      makeReview("Rachel Green", "Toronto, Canada", 5.0, "Ha Long Bay cruise was out of this world", "InterContinental in Da Nang is one of the best hotels on earth.")
    ]
  },
  // travelpro 6 (NEW)
  {
    Id: "pkg-maldives-overwater-retreat",
    BrandId: "travelpro",
    IsDemo: true,
    Title: "Maldives Romantic Overwater Villa Escape",
    Subtitle: "5 Days / 4 Nights all-inclusive luxury lagoon villa with seaplane transfers and private sandbank dining",
    DurationDays: 5,
    DurationNights: 4,
    Price: 1280,
    Currency: "USD",
    Badge: "Honeymoon Special",
    Rating: 5.0,
    ReviewsCount: 190,
    Destinations: ["Maldives", "South Ari Atoll"],
    HotelsIncluded: ["Sun Siyam Iru Fushi (4 Nights Overwater Villa)"],
    Images: [
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80"
    ],
    DayWiseItinerary: [
      { Day: 1, Title: "Arrive Male & Scenic 45-Min Seaplane Flight", Description: "Meet representative at Velana International Airport (MLE). Soar over coral atolls on seaplane to Sun Siyam resort.", Meals: "All-Inclusive Dinner", Hotel: "Sun Siyam Iru Fushi" },
      { Day: 2, Title: "House Reef Snorkeling & Floating Breakfast", Description: "Private floating breakfast in your overwater plunge pool. Afternoon snorkeling with reef sharks and rays.", Meals: "Breakfast, Lunch, Dinner", Hotel: "Sun Siyam Iru Fushi" },
      { Day: 3, Title: "Sunset Dolphin Cruise & Champagne", Description: "Sail on traditional Dhoni boat accompanied by leaping spinner dolphins during tropical golden hour.", Meals: "Breakfast, Lunch, Dinner", Hotel: "Sun Siyam Iru Fushi" },
      { Day: 4, Title: "Private Sandbank Lunch & Couples Spa Treatment", Description: "Castaway boat trip to private deserted white sandbank for private lunch and 60-min beachfront massage.", Meals: "Breakfast, Sandbank Lunch, Dinner", Hotel: "Sun Siyam Iru Fushi" },
      { Day: 5, Title: "Seaplane Return to Male & Departure", Description: "Breakfast overlooking lagoon and return seaplane flight to Male for homeward flight.", Meals: "Breakfast", Hotel: "Checkout" }
    ],
    Inclusions: ["4 Nights in Water Villa with private direct lagoon ladder", "All-Inclusive meal plan (breakfast, lunch, dinner, premium drinks)", "Return seaplane transfers ($520 value per couple included)", "Sunset dolphin cruise and sandbank trip", "Snorkeling equipment rental throughout stay"],
    Exclusions: ["Motorized water sports (jet ski)", "Maldives Green Tax ($6/night)"],
    DepartureDates: ["Daily departures year round"],
    Terms: ["Free cancellation up to 14 days before check-in"],
    Reviews: [
      makeReview("Daniel & Laura Cooper", "Chicago, USA", 5.0, "Absolute paradise for our honeymoon", "The water was glowing turquoise and staff attended to every detail.")
    ]
  }
];

console.log('Constructed PACKAGES count:', PACKAGES.length);
fs.writeFileSync(path.resolve(__dirname, 'packages.json'), JSON.stringify(PACKAGES, null, 2));

