/**
 * Dynamic Demo & Dummy Data for Travel Modules across all brands:
 * - GujjuTours (wanderly)
 * - TripGoAsia (travelpro)
 * - Technoheaven (mytravel)
 */

export interface DemoModuleItem {
  id: string;
  moduleCode: string; // "HOTEL" | "PACKAGE" | "FLIGHT" | "TRANSFER" | "TOUR" | "VISA" | "RESTAURANT" | "BUILDPACKAGE" | "CARRENTAL" | "FLIGHTHOTEL"
  brandKey: "wanderly" | "travelpro" | "mytravel" | "all";
  title: string;
  subtitle: string;
  location: string;
  image: string;
  badge?: string;
  rating: number;
  reviewsCount?: number;
  starRating?: string; // "1★" | "2★" | "3★" | "4★" | "5★"
  category?: string; // "Hotel" | "Aparthotel" | "Apartment" | "Hostel" | "Villa" | "5-Star Luxury" | "4-Star Business" | "Resort Portfolio" | "Boutique Corporate"
  price: string; // e.g. "₹38,500" or "$450"
  unit: string; // "per night" | "per person" | "one way" | "per vehicle" | "per applicant" | "per delegate"
  features: string[];
  departureCity?: string;
  destinationCity?: string;
}

export const MODULE_DEMO_ITEMS: DemoModuleItem[] = [
  {
    "id": "hotel-al-khoory-dubai",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "Al Khoory Executive Hotel",
    "subtitle": "Modern executive hotel located on Al Wasl Road, directly opposite the Iranian Hospita...",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    "badge": "Great Value",
    "rating": 4.8,
    "reviewsCount": 310,
    "starRating": "4★",
    "category": "Hotel",
    "price": "₹6,800",
    "unit": "per night",
    "features": [
      "Free High-Speed Wi-Fi",
      "Pure Veg & Jain Meal Support",
      "Rooftop Swimming Pool",
      "Fitness Centre & Sauna"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "hotel-intercon-marina",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "InterContinental Dubai Marina",
    "subtitle": "A landmark luxury destination situated in the heart of Dubai Marina. Features sweepin...",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    "badge": "5-Star Luxury",
    "rating": 4.9,
    "reviewsCount": 520,
    "starRating": "5★",
    "category": "5-Star Luxury",
    "price": "₹18,500",
    "unit": "per night",
    "features": [
      "Outdoor Heated Infinity Pool",
      "Luxury Marina View Spa",
      "Valet Parking Included",
      "Special Diet Menus On Request"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "hotel-nh-palm",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "NH Collection Dubai The Palm",
    "subtitle": "Perched on Palm Jumeirah with private beach access and an iconic 50-metre rooftop inf...",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80",
    "badge": "Top Pick",
    "rating": 4.9,
    "reviewsCount": 410,
    "starRating": "5★",
    "category": "Resort",
    "price": "₹22,000",
    "unit": "per night",
    "features": [
      "Rooftop Skyline Infinity Pool",
      "Private Beach Club Access",
      "Kids Club with Activities",
      "Multi-Cuisine Dining Options"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "hotel-millennium-mirdif",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "Millennium Place Mirdif",
    "subtitle": "A vibrant lifestyle hotel located within Mirdif Hills Avenue, facing Mushrif Park. Co...",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    "badge": "Family Friendly",
    "rating": 4.8,
    "reviewsCount": 280,
    "starRating": "4★",
    "category": "Hotel",
    "price": "₹7,400",
    "unit": "per night",
    "features": [
      "Outdoor Swimming Pool",
      "Fitness Centre",
      "Spa & Wellness",
      "Free Underground Parking"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "hotel-millennium-marina",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "Millennium Place Marina",
    "subtitle": "Steps from the DMCC Metro Station and Dubai Marina Promenade. Features stylish contem...",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80",
    "badge": "Metro Connected",
    "rating": 4.8,
    "reviewsCount": 390,
    "starRating": "4★",
    "category": "Hotel",
    "price": "₹9,800",
    "unit": "per night",
    "features": [
      "2-Minute Walk to Metro",
      "Outdoor Pool & Sun Deck",
      "24/7 Gym",
      "Coffee Shop & Lounge"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "hotel-taj-maldives",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "Taj Exotica Resort & Spa",
    "subtitle": "Luxury private overwater and beach villas spread along one of the largest natural lag...",
    "location": "Maldives, Maldives",
    "image": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "badge": "Luxury Overwater",
    "rating": 5,
    "reviewsCount": 610,
    "starRating": "5★",
    "category": "Villa",
    "price": "₹64,000",
    "unit": "per night",
    "features": [
      "Private Lagoon Plunge Pool",
      "Speedboat Transfer (15 Mins from MLE)",
      "Award-Winning Jiva Spa",
      "PADI Dive Centre"
    ],
    "destinationCity": "Maldives"
  },
  {
    "id": "hotel-leela-goa",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "The Leela Goa Resort",
    "subtitle": "A 75-acre pristine coastal sanctuary blending Portuguese architectural heritage with ...",
    "location": "Goa, India",
    "image": "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    "badge": "Beachfront Oasis",
    "rating": 4.9,
    "reviewsCount": 440,
    "starRating": "5★",
    "category": "Resort",
    "price": "₹24,500",
    "unit": "per night",
    "features": [
      "Private Mobor Beach",
      "12-Hole Par 3 Golf Course",
      "Ayurvedic Wellness Spa",
      "Free-form Swimming Pools"
    ],
    "destinationCity": "Goa"
  },
  {
    "id": "hotel-lalit-grand-srinagar",
    "moduleCode": "HOTEL",
    "brandKey": "wanderly",
    "title": "The Lalit Grand Palace Srinagar",
    "subtitle": "A historic royal palace overlooking Dal Lake, designed by the Maharaja of Jammu and K...",
    "location": "Kashmir, India",
    "image": "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
    "badge": "Royal Heritage",
    "rating": 4.9,
    "reviewsCount": 370,
    "starRating": "5★",
    "category": "Heritage Hotel",
    "price": "₹28,000",
    "unit": "per night",
    "features": [
      "Dal Lake Panoramic Views",
      "Heated Indoor Swimming Pool",
      "Historic Chinar Lawns",
      "Rejuve The Spa"
    ],
    "destinationCity": "Kashmir"
  },
  {
    "id": "hotel-ayana-bali",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "AYANA Resort & Spa Bali",
    "subtitle": "A cliff-top sanctuary perched 35 metres above Jimbaran Bay. Home to the world-famous ...",
    "location": "Bali, Indonesia",
    "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "badge": "Iconic Clifftop",
    "rating": 4.9,
    "reviewsCount": 890,
    "starRating": "5★",
    "category": "Resort",
    "price": "$295",
    "unit": "per night",
    "features": [
      "Priority Rock Bar Sunset Access",
      "Thalassotherapy Seawater Pool",
      "Kubu Beach Private Incline",
      "14 Pools & 26 Restaurants"
    ],
    "destinationCity": "Bali"
  },
  {
    "id": "hotel-banyan-bangkok",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Banyan Tree Bangkok",
    "subtitle": "An urban sanctuary in Bangkok's central business district on Sathon Road. Famous for ...",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    "badge": "Rooftop Landmark",
    "rating": 4.8,
    "reviewsCount": 650,
    "starRating": "5★",
    "category": "Hotel",
    "price": "$175",
    "unit": "per night",
    "features": [
      "Vertigo & Moon Bar Rooftop",
      "Holistic Banyan Tree Spa",
      "Outdoor Skyline Swimming Pool",
      "Free Shuttle to BTS Sala Daeng"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "hotel-marinabay-sands",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Marina Bay Sands Singapore",
    "subtitle": "The iconic integrated resort of Singapore. Features the world's largest rooftop infin...",
    "location": "Singapore, Singapore",
    "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "badge": "World Icon",
    "rating": 5,
    "reviewsCount": 1420,
    "starRating": "5★",
    "category": "5-Star Luxury",
    "price": "$420",
    "unit": "per night",
    "features": [
      "57th Floor SkyPark Infinity Pool",
      "Direct Access to The Shoppes & Gardens by the Bay",
      "ArtScience Museum Access",
      "Over 45 Dining Venues"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "hotel-keio-tokyo",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Keio Plaza Hotel Tokyo",
    "subtitle": "A prestigious skyscraper hotel in Shinjuku, minutes from Shinjuku Station. Offers pea...",
    "location": "Tokyo, Japan",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "badge": "Shinjuku Central",
    "rating": 4.9,
    "reviewsCount": 760,
    "starRating": "5★",
    "category": "Hotel",
    "price": "$240",
    "unit": "per night",
    "features": [
      "5-Minute Walk to Shinjuku Station",
      "Airport Limousine Bus Stop",
      "Authentic Sado Tea Room",
      "Sky Panorama Lounge"
    ],
    "destinationCity": "Tokyo"
  },
  {
    "id": "hotel-katathani-phuket",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Katathani Phuket Beach Resort",
    "subtitle": "A tranquil beachfront retreat resting along 850 metres of Kata Noi Beach. Features 6 ...",
    "location": "Phuket, Thailand",
    "image": "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1200&q=80",
    "badge": "Direct Beachfront",
    "rating": 4.8,
    "reviewsCount": 490,
    "starRating": "5★",
    "category": "Resort",
    "price": "$165",
    "unit": "per night",
    "features": [
      "Direct Kata Noi Beach Access",
      "6 Swimming Pools & Kids Splash Pool",
      "Tew Son Spa",
      "Seaside Sunset Dining"
    ],
    "destinationCity": "Phuket"
  },
  {
    "id": "hotel-intercon-danang",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "InterContinental Danang Sun Peninsula Resort",
    "subtitle": "A masterpiece designed by architect Bill Bensley, nestled on Monkey Mountain overlook...",
    "location": "Da Nang, Vietnam",
    "image": "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    "badge": "Architectural Marvel",
    "rating": 5,
    "reviewsCount": 430,
    "starRating": "5★",
    "category": "Resort",
    "price": "$380",
    "unit": "per night",
    "features": [
      "Private Sun Peninsula Bay",
      "Nam Tram Hillside Cable Car",
      "HARNN Heritage Spa",
      "La Maison 1888 Michelin Dining"
    ],
    "destinationCity": "Da Nang"
  },
  {
    "id": "hotel-soneva-fushi",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Soneva Fushi Maldives",
    "subtitle": "The pioneering eco-luxury sanctuary in the Baa Atoll UNESCO Biosphere Reserve. Expans...",
    "location": "Maldives, Maldives",
    "image": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "badge": "Eco Luxury",
    "rating": 5,
    "reviewsCount": 380,
    "starRating": "5★",
    "category": "Villa",
    "price": "$850",
    "unit": "per night",
    "features": [
      "Private Lagoon Waterslide",
      "24/7 Dedicated Barefoot Guardian Butler",
      "Astronomical Observatory",
      "Open-Air Cinema Paradiso"
    ],
    "destinationCity": "Maldives"
  },
  {
    "id": "hotel-shangri-la-bangkok",
    "moduleCode": "HOTEL",
    "brandKey": "travelpro",
    "title": "Shangri-La Bangkok Riverside",
    "subtitle": "A magnificent riverfront sanctuary beside the Chao Phraya River with adjacent access ...",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1200&q=80",
    "badge": "Riverfront Classic",
    "rating": 4.9,
    "reviewsCount": 780,
    "starRating": "5★",
    "category": "Hotel",
    "price": "$190",
    "unit": "per night",
    "features": [
      "Direct Chao Phraya River Views",
      "Two Freeform Swimming Pools",
      "CHI The Spa",
      "Direct Skytrain Access"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "act-dubai-desert-safari",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Premium Evening Desert Safari with BBQ Dinner",
    "subtitle": "Dune bashing, camel ride, Tanoura show & 100% Pure Veg / Jain meal counter",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    "badge": "6 Hours",
    "rating": 4.9,
    "reviewsCount": 420,
    "category": "Desert Safari",
    "price": "₹2,499",
    "unit": "per person",
    "features": [
      "Thrilling 4x4 dune bashing in red Lahbab desert",
      "Sunset photography atop golden desert dunes",
      "Camel ride and traditional henna tattooing",
      "Live Tanoura dance and fire acrobatics show"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "act-burj-khalifa",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Burj Khalifa: At the Top (Levels 124 & 125)",
    "subtitle": "World's fastest double-deck elevator & 360-degree views of Dubai skyline",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "badge": "2 Hours",
    "rating": 4.9,
    "reviewsCount": 890,
    "category": "City Landmark",
    "price": "₹3,850",
    "unit": "per person",
    "features": [
      "Ride the high-speed elevator at 10 metres per second",
      "Panoramic views of Arabian Gulf and Dubai desert",
      "High-powered optical telescopes on outdoor observation terrace",
      "Interactive digital floor animation of Dubai's history"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "act-goa-catamaran",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Luxury Catamaran Cruise & Dolphin Safari",
    "subtitle": "Scenic coastal sail along Panaji waters with dolphin sightings and music",
    "location": "Goa, India",
    "image": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    "badge": "3 Hours",
    "rating": 4.8,
    "reviewsCount": 240,
    "category": "Boat Cruise",
    "price": "₹1,850",
    "unit": "per person",
    "features": [
      "Cruising past historic Aguada Fort and Miramar beach",
      "High probability wild dolphin watching in Mandovi bay",
      "Snacks, fresh coconut water, and Goan music on board",
      "Safe catamaran with certified life guards"
    ],
    "destinationCity": "Goa"
  },
  {
    "id": "act-udaipur-boat",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Royal Lake Pichola Private Boat Tour & Jagmandir Island",
    "subtitle": "Glide past the City Palace, Taj Lake Palace, and explore historical Jagmandir",
    "location": "Udaipur, India",
    "image": "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
    "badge": "2 Hours",
    "rating": 4.9,
    "reviewsCount": 310,
    "category": "Heritage Excursion",
    "price": "₹1,600",
    "unit": "per person",
    "features": [
      "Private boat with royal cushions and shaded canopy",
      "Close-up views of City Palace marble facades from water",
      "30-minute stopover at Jagmandir Island Palace",
      "Live commentary on Mewar royal history by certified local guide"
    ],
    "destinationCity": "Udaipur"
  },
  {
    "id": "tour-dubai-marina-dhow-cruise",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Dubai Marina Luxury Glass Dhow Cruise & Jain Buffet",
    "subtitle": "Illuminated evening cruise through Dubai Marina, JBR, and Ain Dubai with live Tanoura",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "badge": "2 Hours",
    "rating": 4.8,
    "reviewsCount": 390,
    "category": "Dinner Cruise",
    "price": "₹1,999",
    "unit": "per person",
    "features": [
      "Gliding through illuminated Dubai Marina skyline and Ain Dubai",
      "Live Egyptian Tanoura dance and international ambient music",
      "Dedicated Pure Veg & Jain buffet catering counter",
      "Open-air upper deck panoramic photography terrace"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "tour-kerala-alleppey-houseboat",
    "moduleCode": "TOUR",
    "brandKey": "wanderly",
    "title": "Alleppey Backwaters Private Houseboat Day Cruise & Sadhya",
    "subtitle": "Glide along emerald canals, paddy fields, and tranquil lagoons with fresh vegetarian lunch",
    "location": "Alleppey, India",
    "image": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    "badge": "5 Hours",
    "rating": 4.9,
    "reviewsCount": 280,
    "category": "Backwater Cruise",
    "price": "₹3,200",
    "unit": "per person",
    "features": [
      "Private traditional Kettuvallam wooden houseboat with crew",
      "Scenic cruise through Vembanad Lake and narrow palm-lined canals",
      "Authentic Kerala vegetarian Sadhya served on fresh banana leaf",
      "Village walk stopover to observe coir making and village life"
    ],
    "destinationCity": "Alleppey"
  },
  {
    "id": "act-bali-nusa-penida",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Nusa Penida Island Speedboat Day Tour & Kelingking Cliff",
    "subtitle": "T-Rex cliff photography, Broken Beach, Angel's Billabong & Crystal Bay snorkel",
    "location": "Bali, Indonesia",
    "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "badge": "9 Hours",
    "rating": 4.9,
    "reviewsCount": 540,
    "category": "Island Adventure",
    "price": "$65",
    "unit": "per person",
    "features": [
      "High-speed return speedboat cruise between Sanur and Nusa Penida",
      "Iconic views of Kelingking 'T-Rex' coastal cliff",
      "Natural infinity pool at Angel's Billabong and Broken Beach rock arch",
      "Snorkeling in Crystal Bay with tropical reef fish and sea turtles"
    ],
    "destinationCity": "Bali"
  },
  {
    "id": "act-bangkok-cruise",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Chao Phraya Princess Luxury Buffet Dinner Cruise",
    "subtitle": "Glide past illuminated Wat Arun and the Grand Palace with live jazz band",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "badge": "2.5 Hours",
    "rating": 4.8,
    "reviewsCount": 410,
    "category": "River Cruise",
    "price": "$42",
    "unit": "per person",
    "features": [
      "Panoramic views of Wat Arun Temple of Dawn and Rama VIII Bridge lit up",
      "Sumptuous international and authentic Thai buffet dinner with seafood and veg options",
      "Live professional saxophonist and pop jazz singer on board",
      "Open-air upper deck with cooling river breeze"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "act-singapore-night-safari",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Singapore Night Safari Tram Adventure & Animal Presentation",
    "subtitle": "World's first nocturnal wildlife park with multi-sensory guided tram ride",
    "location": "Singapore, Singapore",
    "image": "https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80",
    "badge": "3.5 Hours",
    "rating": 4.8,
    "reviewsCount": 670,
    "category": "Wildlife & Nature",
    "price": "$55",
    "unit": "per person",
    "features": [
      "40-minute open-sided tram ride through 6 geographical night zones",
      "Observe over 900 nocturnal animals in natural rainforest habitats",
      "Creatures of the Night interactive educational presentation",
      "Walk the atmospheric fishing cat and leopard walking trails"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "act-tokyo-mt-fuji",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Mount Fuji 5th Station & Lake Kawaguchi Sightseeing Day Trip",
    "subtitle": "Panoramic mountain vistas, Oshino Hakkai spring ponds & Oishi Park views",
    "location": "Tokyo, Japan",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "badge": "10 Hours",
    "rating": 4.9,
    "reviewsCount": 480,
    "category": "Mountain Scenic",
    "price": "$95",
    "unit": "per person",
    "features": [
      "Ascend Mount Fuji 5th Station at 2,300 meters above sea level",
      "Pure spring water ponds of UNESCO heritage Oshino Hakkai village",
      "Seasonal flower fields and Fuji reflection at Oishi Park Lake Kawaguchi",
      "Comfortable luxury coach with onboard Wi-Fi and bilingual guide"
    ],
    "destinationCity": "Tokyo"
  },
  {
    "id": "tour-phuket-phi-phi-maya-catamaran",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Phi Phi Islands & Maya Bay Luxury Speed Catamaran with Snorkel",
    "subtitle": "Explore Maya Bay, Pileh Lagoon, Monkey Beach & Bamboo Island with naturalist guide",
    "location": "Phuket, Thailand",
    "image": "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    "badge": "8 Hours",
    "rating": 4.9,
    "reviewsCount": 460,
    "category": "Island Excursion",
    "price": "$78",
    "unit": "per person",
    "features": [
      "Cruising on twin-hull high speed catamaran with shaded lounge",
      "Step onto powdery white sands of Maya Bay ('The Beach')",
      "Swim in emerald waters of Pileh Lagoon surrounded by limestone cliffs",
      "Reef snorkeling with parrotfish, clownfish, and sea turtles at Bamboo Island"
    ],
    "destinationCity": "Phuket"
  },
  {
    "id": "tour-danang-ba-na-golden-bridge",
    "moduleCode": "TOUR",
    "brandKey": "travelpro",
    "title": "Ba Na Hills Cable Car & Golden Giant Hands Bridge Private Tour",
    "subtitle": "World-record cable car ride, French Village, Fantasy Park, and sunrise views from the Golden Bridge",
    "location": "Da Nang, Vietnam",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "badge": "7 Hours",
    "rating": 4.8,
    "reviewsCount": 310,
    "category": "Mountain Scenic",
    "price": "$68",
    "unit": "per person",
    "features": [
      "Walk along the 150m-long Golden Bridge held by colossal stone hands",
      "Ride the Guinness World Record longest single-wire cable car system",
      "Explore the romantic French Village and Debay 1923 Wine Cellar",
      "Linh Ung Pagoda and panoramic coastal views of Da Nang bay"
    ],
    "destinationCity": "Da Nang"
  },
  {
    "id": "pkg-dubai-grand-delight",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Dubai Grand Delight: Stays, Desert Safari & Burj Khalifa",
    "subtitle": "5 Days / 4 Nights luxury holiday with private transfers, 4-Star stay, and Pure Veg & Jain dining care",
    "location": "Dubai & Abu Dhabi",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "badge": "Bestseller",
    "rating": 4.9,
    "reviewsCount": 310,
    "price": "₹34,999",
    "unit": "5D / 4N",
    "features": [
      "4 Nights in 4-Star Al Khoory Executive Hotel",
      "Daily breakfast with Jain options",
      "Dubai Airport private return transfers in Toyota Previa",
      "Burj Khalifa 124/125th floor tickets"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "pkg-kashmir-paradise",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam Family Holiday",
    "subtitle": "6 Days / 5 Nights luxury Dal Lake houseboat, Gondola cable car ride & saffron valley trail",
    "location": "Srinagar & Gulmarg & Pahalgam",
    "image": "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1200&q=80",
    "badge": "Nature Scenic",
    "rating": 4.9,
    "reviewsCount": 240,
    "price": "₹26,500",
    "unit": "6D / 5N",
    "features": [
      "5 Nights luxury accommodation",
      "Daily breakfast and dinner (100% vegetarian / Jain friendly)",
      "Private Innova Crysta for all 6 days",
      "Gondola Phase 1 & 2 tickets included"
    ],
    "destinationCity": "Srinagar"
  },
  {
    "id": "pkg-kerala-backwaters-serenity",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Kerala Backwaters & Hill Serenity: Munnar, Thekkady & Alleppey",
    "subtitle": "5 Days / 4 Nights tea plantation walks, wildlife sanctuary, and luxury houseboat stay with Jain meals",
    "location": "Munnar & Thekkady & Alleppey & Kochi",
    "image": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    "badge": "Nature Escape",
    "rating": 4.9,
    "reviewsCount": 220,
    "price": "₹22,999",
    "unit": "5D / 4N",
    "features": [
      "4 Nights stays including private 1-bedroom AC houseboat",
      "Daily breakfast & dinner + full board on houseboat",
      "Dedicated AC private sedan for all transfers & sightseeing",
      "All state road taxes, parking, and driver allowances"
    ],
    "destinationCity": "Munnar"
  },
  {
    "id": "pkg-royal-rajasthan",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Royal Rajasthan Heritage: Jaipur, Jodhpur & Udaipur Palace Trail",
    "subtitle": "6 Days / 5 Nights royal palace suites, sunset camel ride, and authentic Rajasthani vegetarian hospitality",
    "location": "Jaipur & Jodhpur & Udaipur",
    "image": "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
    "badge": "Heritage Classic",
    "rating": 4.9,
    "reviewsCount": 195,
    "price": "₹28,500",
    "unit": "6D / 5N",
    "features": [
      "5 Nights heritage palace hotel stays",
      "Daily breakfast and 3 royal dinners",
      "Private chauffeur-driven Innova Crysta throughout",
      "Lake Pichola boat cruise tickets"
    ],
    "destinationCity": "Jaipur"
  },
  {
    "id": "pkg-singapore-malaysia-twin",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Singapore & Kuala Lumpur Family Explorer",
    "subtitle": "6 Days / 5 Nights Universal Studios, Gardens by the Bay, Genting Cable Car, and Indian vegetarian dining",
    "location": "Singapore & Kuala Lumpur & Genting Highlands",
    "image": "https://images.unsplash.com/photo-1506351421178-63b52a2d15c2?auto=format&fit=crop&w=1200&q=80",
    "badge": "Family Favorite",
    "rating": 4.8,
    "reviewsCount": 275,
    "price": "₹52,999",
    "unit": "6D / 5N",
    "features": [
      "3 Nights 4-Star Singapore + 2 Nights 5-Star KL",
      "Daily breakfast + 2 Indian dinners",
      "Universal Studios 1-Day Pass",
      "Night Safari admission & tram"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "pkg-bali-tropical-jain",
    "moduleCode": "PACKAGE",
    "brandKey": "wanderly",
    "title": "Bali Tropical Delight with Guaranteed Pure Veg & Jain Dining",
    "subtitle": "5 Days / 4 Nights Ubud private pool villa, Kintamani volcano, Tanah Lot sunset, and daily Jain meals",
    "location": "Ubud & Seminyak & Kintamani",
    "image": "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80",
    "badge": "Jain Friendly",
    "rating": 4.9,
    "reviewsCount": 310,
    "price": "₹39,999",
    "unit": "5D / 4N",
    "features": [
      "4 Nights in luxury 5-star pool villas & resorts",
      "Daily breakfast + 4 Indian vegetarian/Jain dinners",
      "Private air-conditioned vehicle with English-speaking Balinese chauffeur",
      "All temple entry tickets & sarong rentals"
    ],
    "destinationCity": "Ubud"
  },
  {
    "id": "pkg-bali-island-explorer",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Bali & Nusa Penida: Island Explorer & Cliffside Villas",
    "subtitle": "6 Days / 5 Nights boutique jungle hideaway in Ubud & cliffside luxury villa in Uluwatu",
    "location": "Ubud & Nusa Penida & Uluwatu",
    "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "badge": "Curated Boutique",
    "rating": 4.9,
    "reviewsCount": 280,
    "price": "$580",
    "unit": "6D / 5N",
    "features": [
      "5 Nights in luxury 5-star handpicked boutique properties",
      "Daily artisan breakfasts",
      "Private luxury vehicle & English-speaking destination specialist",
      "Private Nusa Penida speedboat tour with snorkel gear"
    ],
    "destinationCity": "Ubud"
  },
  {
    "id": "pkg-japan-golden-route",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Tokyo & Kyoto: Imperial Heritage & Bullet Train Odyssey",
    "subtitle": "7 Days / 6 Nights luxury boutique ryokan stays, Shinkansen bullet train & tea ceremony",
    "location": "Tokyo & Mount Fuji & Kyoto",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "badge": "Signature Journey",
    "rating": 4.9,
    "reviewsCount": 340,
    "price": "$1,150",
    "unit": "7D / 6N",
    "features": [
      "6 Nights luxury 5-star accommodation",
      "Daily breakfast + 3 Michelin-grade Kaiseki dinners",
      "First Class Shinkansen Green Car tickets",
      "Licensed English-speaking private cultural guides in Tokyo and Kyoto"
    ],
    "destinationCity": "Tokyo"
  },
  {
    "id": "pkg-thailand-twin-cities",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Bangkok & Phuket Tropical Highlights",
    "subtitle": "6 Days / 5 Nights boutique stays, private longtail canal tour, and Phi Phi luxury catamaran cruise",
    "location": "Bangkok & Phuket",
    "image": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "badge": "Bestseller",
    "rating": 4.8,
    "reviewsCount": 230,
    "price": "$620",
    "unit": "6D / 5N",
    "features": [
      "5 Nights 5-Star luxury accommodations",
      "Daily buffet breakfast",
      "Private airport transfers in both cities",
      "Domestic flight Bangkok to Phuket included"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "pkg-singapore-sentosa-luxury",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Singapore & Sentosa Island Luxury Discovery",
    "subtitle": "4 Days / 3 Nights Marina Bay Sands suite, private yacht charter to Southern Islands, and Michelin dining",
    "location": "Singapore & Sentosa Island",
    "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "badge": "Luxury Curated",
    "rating": 4.9,
    "reviewsCount": 175,
    "price": "$690",
    "unit": "4D / 3N",
    "features": [
      "3 Nights in Marina Bay Sands Premier Suite",
      "Daily champagne breakfast at Spago",
      "Private 4-hour yacht charter with crew and refreshments",
      "Airport Mercedes S-Class round-trip transfers"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "pkg-vietnam-wonders",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Vietnam Wonders: Hanoi, Ha Long Bay & Da Nang",
    "subtitle": "7 Days / 6 Nights overnight luxury junk cruise, Ba Na Hills Golden Bridge, and Hoi An lantern tour",
    "location": "Hanoi & Ha Long Bay & Da Nang & Hoi An",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "badge": "Top Choice",
    "rating": 4.9,
    "reviewsCount": 260,
    "price": "$780",
    "unit": "7D / 6N",
    "features": [
      "6 Nights luxury accommodations including 5-star Ha Long cruise",
      "Daily breakfast + 5 gourmet meals",
      "Domestic flight Hanoi to Da Nang included",
      "All private guided tours and entry fees"
    ],
    "destinationCity": "Hanoi"
  },
  {
    "id": "pkg-maldives-overwater-retreat",
    "moduleCode": "PACKAGE",
    "brandKey": "travelpro",
    "title": "Maldives Romantic Overwater Villa Escape",
    "subtitle": "5 Days / 4 Nights all-inclusive luxury lagoon villa with seaplane transfers and private sandbank dining",
    "location": "Maldives & South Ari Atoll",
    "image": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80",
    "badge": "Honeymoon Special",
    "rating": 5,
    "reviewsCount": 190,
    "price": "$1,280",
    "unit": "5D / 4N",
    "features": [
      "4 Nights in Water Villa with private direct lagoon ladder",
      "All-Inclusive meal plan (breakfast, lunch, dinner, premium drinks)",
      "Return seaplane transfers ($520 value per couple included)",
      "Sunset dolphin cruise and sandbank trip"
    ],
    "destinationCity": "Maldives"
  },
  {
    "id": "trf-dubai-airport-downtown",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Dubai Airport (DXB) to Downtown / Marina Private Transfer",
    "subtitle": "Dubai International Airport (DXB) ⇄ Downtown / Dubai Marina / Palm Jumeirah",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 380,
    "price": "₹2,200",
    "unit": "one way",
    "features": [
      "Spacious 7-Seater",
      "Dedicated Luggage Trunk",
      "Gujarati-Speaking Driver Available"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "trf-goa-airport-resorts",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Goa Dabolim / Mopa Airport to Beach Resorts",
    "subtitle": "Goa Airport (GOI / GOX) ⇄ North Goa (Calangute/Candolim) & South Goa (Cavelossim)",
    "location": "Goa, India",
    "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 290,
    "price": "₹1,800",
    "unit": "one way",
    "features": [
      "Chilled AC",
      "Toll & Parking Included",
      "Experienced Local Driver"
    ],
    "destinationCity": "Goa"
  },
  {
    "id": "trf-mumbai-airport-city",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Mumbai Airport (BOM) to South Mumbai / Suburbs Private Transfer",
    "subtitle": "Chhatrapati Shivaji Maharaj Airport (BOM) ⇄ Bandra / BKC / Colaba / Marine Drive",
    "location": "Mumbai, India",
    "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 310,
    "price": "₹1,600",
    "unit": "one way",
    "features": [
      "AC Comfort",
      "Bandra-Worli Sea Link Toll Included",
      "Instant Pickup"
    ],
    "destinationCity": "Mumbai"
  },
  {
    "id": "trf-cochin-airport-munnar",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Cochin Airport (COK) to Munnar Hill Station Private Transfer",
    "subtitle": "Cochin International Airport (COK) ⇄ Munnar Tea Gardens / Resort Drop",
    "location": "Cochin, India",
    "image": "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 220,
    "price": "₹3,400",
    "unit": "one way",
    "features": [
      "Expert Hill Chauffeur",
      "Waterfall Photo Stops Included",
      "Smooth Hill Cornering"
    ],
    "destinationCity": "Cochin"
  },
  {
    "id": "trf-jaipur-airport-heritage",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Jaipur Airport (JAI) to Old City / Heritage Hotels Private Transfer",
    "subtitle": "Jaipur International Airport (JAI) ⇄ Bani Park / C-Scheme / Amer / Old City",
    "location": "Jaipur, India",
    "image": "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 180,
    "price": "₹1,200",
    "unit": "one way",
    "features": [
      "AC Sedan",
      "Airport Toll Included",
      "Fast Navigation"
    ],
    "destinationCity": "Jaipur"
  },
  {
    "id": "trf-delhi-airport-agra",
    "moduleCode": "TRANSFER",
    "brandKey": "wanderly",
    "title": "Delhi IGI Airport (DEL) to Agra Taj Mahal Express Highway Transfer",
    "subtitle": "Indira Gandhi International Airport (DEL) ⇄ Agra City / Taj Mahal Hotels",
    "location": "Delhi, India",
    "image": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 260,
    "price": "₹4,200",
    "unit": "one way",
    "features": [
      "Yamuna Expressway Fast Tag Included",
      "Complimentary Refreshments",
      "Smooth 3.5h Non-Stop Ride"
    ],
    "destinationCity": "Delhi"
  },
  {
    "id": "trf-bali-airport-seminyak",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Bali Ngurah Rai Airport (DPS) to Seminyak / Canggu Private Transfer",
    "subtitle": "Denpasar Airport (DPS) ⇄ Kuta / Seminyak / Canggu / Sanur",
    "location": "Bali, Indonesia",
    "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 420,
    "price": "$24",
    "unit": "one way",
    "features": [
      "Cold AC",
      "Sim Card Setup Assistance",
      "Airport Parking Fee Included"
    ],
    "destinationCity": "Bali"
  },
  {
    "id": "trf-bangkok-airport-sukhumvit",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Bangkok Suvarnabhumi Airport (BKK) to Downtown Sukhumvit",
    "subtitle": "Suvarnabhumi Airport (BKK) ⇄ Sukhumvit / Silom / Siam / Sathorn",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 360,
    "price": "$32",
    "unit": "one way",
    "features": [
      "Expressway Tolls Included",
      "Leather Interior",
      "Fast English Dispatch"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "trf-singapore-airport-marina",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Singapore Changi Airport (SIN) to Marina Bay / Orchard Road",
    "subtitle": "Changi Airport (Terminals 1-4) ⇄ Marina Bay / Orchard / Sentosa Island",
    "location": "Singapore, Singapore",
    "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 490,
    "price": "$38",
    "unit": "one way",
    "features": [
      "Immaculate Mercedes Comfort",
      "Flight Tracker Included",
      "Meet & Greet at Belt Exit"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "trf-tokyo-airport-shinjuku",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Tokyo Haneda Airport (HND) to Shinjuku / Shibuya Private Van",
    "subtitle": "Haneda Airport (HND) ⇄ Shinjuku / Shibuya / Ginza / Roppongi",
    "location": "Tokyo, Japan",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 380,
    "price": "$75",
    "unit": "one way",
    "features": [
      "Executive Reclining Captain Seats",
      "Automatic Sliding Doors",
      "Bilingual Chauffeur"
    ],
    "destinationCity": "Tokyo"
  },
  {
    "id": "trf-phuket-airport-patong",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Phuket International Airport (HKT) to Patong Beach / Kata",
    "subtitle": "Phuket Airport (HKT) ⇄ Patong / Kata / Karon / Bang Tao",
    "location": "Phuket, Thailand",
    "image": "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 290,
    "price": "$28",
    "unit": "one way",
    "features": [
      "High Roof AC Van",
      "Luggage Trailer on Request",
      "Airport Gate Pickup"
    ],
    "destinationCity": "Phuket"
  },
  {
    "id": "trf-danang-airport-hoian",
    "moduleCode": "TRANSFER",
    "brandKey": "travelpro",
    "title": "Da Nang Airport (DAD) to Hoi An Ancient Town Private Transfer",
    "subtitle": "Da Nang Airport (DAD) ⇄ Hoi An Old Town / An Bang Beach Resorts",
    "location": "Da Nang, Vietnam",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 240,
    "price": "$22",
    "unit": "one way",
    "features": [
      "Scenic 45-min Coastal Drive",
      "Fixed Net Price",
      "English-Friendly Driver"
    ],
    "destinationCity": "Da Nang"
  },
  {
    "id": "visa-uae-dubai",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Dubai / UAE Express Tourist eVisa",
    "subtitle": "Fast-track, 100% paperless electronic visa issued directly through GDRFA / ICP immigr...",
    "location": "United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "₹6,800",
    "unit": "per applicant",
    "features": [
      "24 to 48 Hours",
      "60 Days from issue",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "United Arab Emirates"
  },
  {
    "id": "visa-singapore-tourist",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Singapore Tourist eVisa (Level 1 Authorized Submission)",
    "subtitle": "Official electronic submission via Singapore ICA authorized visa agent. Delivered as ...",
    "location": "Singapore",
    "image": "https://images.unsplash.com/photo-1506351421178-63b52a2d15c2?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "₹2,900",
    "unit": "per applicant",
    "features": [
      "3 to 4 Working Days",
      "Up to 2 Years",
      "Multiple Entry",
      "100% Online"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "visa-thailand-evisa",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Thailand Tourist eVisa & Fast-Track Assistance",
    "subtitle": "Electronic tourist visa pre-approval bypassing long airport queues at Bangkok and Phu...",
    "location": "Thailand",
    "image": "https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.8,
    "price": "₹3,200",
    "unit": "per applicant",
    "features": [
      "3 to 5 Working Days",
      "90 Days",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Thailand"
  },
  {
    "id": "visa-malaysia-evisa",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Malaysia eNTRI / Tourist eVisa",
    "subtitle": "Official electronic travel authorization for Indian tourists visiting Kuala Lumpur an...",
    "location": "Malaysia",
    "image": "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80",
    "badge": "98% Success",
    "rating": 4.8,
    "price": "₹2,400",
    "unit": "per applicant",
    "features": [
      "2 to 3 Working Days",
      "90 Days",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Malaysia"
  },
  {
    "id": "visa-vietnam-evisa",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Vietnam 30-Day / 90-Day Electronic Tourist Visa",
    "subtitle": "Direct electronic visa approved by Vietnam Immigration Department with QR code verifi...",
    "location": "Vietnam",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "₹2,100",
    "unit": "per applicant",
    "features": [
      "3 Working Days",
      "30 Days",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Vietnam"
  },
  {
    "id": "visa-sri-lanka-eta",
    "moduleCode": "VISA",
    "brandKey": "wanderly",
    "title": "Sri Lanka Electronic Travel Authorization (ETA)",
    "subtitle": "Fast-track electronic clearance issued within 24 hours for holidaymakers visiting Col...",
    "location": "Sri Lanka",
    "image": "https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=1200&q=80",
    "badge": "100% Success",
    "rating": 4.9,
    "price": "₹3,600",
    "unit": "per applicant",
    "features": [
      "12 to 24 Hours",
      "180 Days",
      "Double Entry",
      "100% Online"
    ],
    "destinationCity": "Sri Lanka"
  },
  {
    "id": "visa-indonesia-voa",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "Indonesia Bali Electronic Visa on Arrival (e-VOA)",
    "subtitle": "Official electronic Visa on Arrival avoiding airport queues at Denpasar (DPS) and Jak...",
    "location": "Indonesia",
    "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
    "badge": "100% Success",
    "rating": 4.9,
    "price": "$45",
    "unit": "per applicant",
    "features": [
      "24 Hours",
      "90 Days to enter",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Indonesia"
  },
  {
    "id": "visa-japan-tourist",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "Japan Short-Term Single / Double Entry Tourist eVisa",
    "subtitle": "Digital tourist visa for eligible international passport holders visiting Tokyo, Kyot...",
    "location": "Japan",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "badge": "98% Success",
    "rating": 4.9,
    "price": "$55",
    "unit": "per applicant",
    "features": [
      "5 Working Days",
      "90 Days",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Japan"
  },
  {
    "id": "visa-singapore-entry",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "Singapore Electronic Arrival & Tourist Visa",
    "subtitle": "Fast-track electronic submission for leisure and business travelers visiting Singapor...",
    "location": "Singapore",
    "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "$35",
    "unit": "per applicant",
    "features": [
      "2 to 3 Working Days",
      "Up to 2 Years",
      "Multiple Entry",
      "100% Online"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "visa-thailand-tourist",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "Thailand 60-Day Tourist eVisa Service",
    "subtitle": "Official electronic tourist visa pre-cleared by Royal Thai Embassy with direct PDF de...",
    "location": "Thailand",
    "image": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.8,
    "price": "$48",
    "unit": "per applicant",
    "features": [
      "3 to 4 Working Days",
      "90 Days",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "Thailand"
  },
  {
    "id": "visa-vietnam-multi-entry",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "Vietnam 90-Day Multiple Entry Tourist eVisa",
    "subtitle": "Flexible 90-day electronic visa allowing multiple entries across Vietnam, Cambodia an...",
    "location": "Vietnam",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "$65",
    "unit": "per applicant",
    "features": [
      "3 Working Days",
      "90 Days",
      "Multiple Entry",
      "100% Online"
    ],
    "destinationCity": "Vietnam"
  },
  {
    "id": "visa-uae-tourist-intl",
    "moduleCode": "VISA",
    "brandKey": "travelpro",
    "title": "UAE Dubai 30/60 Days Multi-Country Tourist Visa",
    "subtitle": "Electronic tourist visa for international visitors stopping over or holidaying in Dub...",
    "location": "United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    "badge": "99% Success",
    "rating": 4.9,
    "price": "$89",
    "unit": "per applicant",
    "features": [
      "24 to 36 Hours",
      "60 Days to enter",
      "Single Entry",
      "100% Online"
    ],
    "destinationCity": "United Arab Emirates"
  },
  {
    "id": "rest-rasoi-ghar-dubai",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Rasoi Ghar Restaurant Dubai",
    "subtitle": "100% Pure Vegetarian & Jain Gujarati/Rajasthani Thali",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 420,
    "price": "₹₹ (Moderate)",
    "unit": "average meal",
    "features": [
      "Unlimited Grand Royal Thali served in bronze katoris",
      "Daily changing menu with Dal Baati Churma, Gujarati Kadi, and Khichdi",
      "100% No Onion, No Garlic, No Root vegetables Jain counter",
      "Freshly baked Phulkas and hot Jalebi with Rabdi"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "rest-maharaja-bhog-dubai",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Maharaja Bhog Dubai",
    "subtitle": "Royal Vegetarian Feast & Unlimited Gujarati-Rajasthani Thali",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 380,
    "price": "₹₹ (Moderate)",
    "unit": "average meal",
    "features": [
      "Royal 30-item Thali",
      "Kesari Shrikhand",
      "Dal Baati Churma",
      "Paneer Lababdar"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "rest-kailash-parbat-dubai",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Kailash Parbat Dubai",
    "subtitle": "Authentic Sindhi Specialties, Mumbai Chaat & Jain Dining",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 350,
    "price": "₹₹ (Moderate)",
    "unit": "average meal",
    "features": [
      "Pani Puri with Mineral Water",
      "Sindhi Kadi Chawal",
      "Chole Bhature",
      "Sev Puri"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "rest-govindas-bangkok",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Govinda's Pure Vegetarian Bangkok",
    "subtitle": "100% Satvik & Jain Italian / North Indian Vegetarian",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 290,
    "price": "₹₹ (Moderate)",
    "unit": "average meal",
    "features": [
      "Wood-fired Jain Pizzas without onion/garlic",
      "Creamy Dal Makhani",
      "Homemade Eggless Gnocchi",
      "Paneer Tikka"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "rest-shiv-sagar-dubai",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Shiv Sagar Dubai",
    "subtitle": "Iconic Mumbai Fast Food, Pav Bhaji & South Indian",
    "location": "Dubai, United Arab Emirates",
    "image": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 410,
    "price": "₹ (Budget-Friendly)",
    "unit": "average meal",
    "features": [
      "Jain Special Pav Bhaji (Made with banana and tomato)",
      "Crisp Masala Dosa with Sambar",
      "Veg Triple Schezwan Fried Rice",
      "Falooda"
    ],
    "destinationCity": "Dubai"
  },
  {
    "id": "rest-navratna-colombo",
    "moduleCode": "RESTAURANT",
    "brandKey": "wanderly",
    "title": "Navratna Pure Vegetarian Colombo",
    "subtitle": "Fine Dining North & South Indian Jain Cuisine",
    "location": "Colombo, Sri Lanka",
    "image": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 270,
    "price": "₹₹ (Moderate)",
    "unit": "average meal",
    "features": [
      "Shahi Paneer Jain Style",
      "Dum Biryani with Mint Raita",
      "Saffron Rasmalai",
      "South Indian Filter Coffee"
    ],
    "destinationCity": "Colombo"
  },
  {
    "id": "rest-locavore-bali",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Locavore NXT Ubud Bali",
    "subtitle": "Hyper-Local Contemporary Indonesian Gastronomy",
    "location": "Bali, Indonesia",
    "image": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 380,
    "price": "$$$$ (Fine Dining)",
    "unit": "average meal",
    "features": [
      "16-course modern Indonesian tasting menu celebrating indigenous farmers",
      "Heritage Balinese heirloom rice infused with galangal and coconut",
      "Fermented wild mountain berries with tropical cacao",
      "Natural wine and artisanal botanical cocktail pairing"
    ],
    "destinationCity": "Bali"
  },
  {
    "id": "rest-supanniga-bangkok",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Supanniga Eating Room Bangkok",
    "subtitle": "Chao Phraya Riverside Heritage Thai Recipes",
    "location": "Bangkok, Thailand",
    "image": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 320,
    "price": "$$ (Moderate)",
    "unit": "average meal",
    "features": [
      "Grandmother's Massaman Curry with slow-cooked beef",
      "Crispy Catfish with green mango salad",
      "Pad Thai with river prawns",
      "Mango Sticky Rice"
    ],
    "destinationCity": "Bangkok"
  },
  {
    "id": "rest-candlenut-singapore",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Candlenut Singapore",
    "subtitle": "World's First Michelin-Starred Peranakan & Straits Kitchen",
    "location": "Singapore, Singapore",
    "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 410,
    "price": "$$$ (Upscale)",
    "unit": "average meal",
    "features": [
      "Ayam Buah Keluak (black nut curry)",
      "Blue Swimmer Crab Curry with turmeric and galangal",
      "Kueh Salat dessert",
      "Westholme Wagyu Rendang"
    ],
    "destinationCity": "Singapore"
  },
  {
    "id": "rest-narisawa-tokyo",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Narisawa Tokyo",
    "subtitle": "Innovative Satoyama Gastronomy & Japanese Forest Cuisine",
    "location": "Tokyo, Japan",
    "image": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.9,
    "reviewsCount": 450,
    "price": "$$$$ (Fine Dining)",
    "unit": "average meal",
    "features": [
      "'Bread of the Forest' baked live at the table",
      "Satoyama Scenery seasonal soup",
      "Charcoal-grilled Kobe Beef",
      "Kiso cedarwood smoked cedar fish"
    ],
    "destinationCity": "Tokyo"
  },
  {
    "id": "rest-blue-elephant-phuket",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Blue Elephant Royal Thai Phuket",
    "subtitle": "Royal Thai Cuisine in Historic Sino-Portuguese Mansion",
    "location": "Phuket, Thailand",
    "image": "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 360,
    "price": "$$$ (Upscale)",
    "unit": "average meal",
    "features": [
      "Royal Green Curry with chicken dumplings",
      "Black Pepper Crab Phuket style",
      "Tom Kha Gai in young coconut",
      "Crispy Duck with tamarind sauce"
    ],
    "destinationCity": "Phuket"
  },
  {
    "id": "rest-morning-glory-hoian",
    "moduleCode": "RESTAURANT",
    "brandKey": "travelpro",
    "title": "Morning Glory Signature Hoi An & Da Nang",
    "subtitle": "Authentic Central Vietnamese Heritage Street Cuisine",
    "location": "Da Nang, Vietnam",
    "image": "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    "rating": 4.8,
    "reviewsCount": 390,
    "price": "$$ (Moderate)",
    "unit": "average meal",
    "features": [
      "Cao Lau noodles with heritage smoked pork",
      "White Rose dumplings (Banh Bao Banh Vac)",
      "Crispy Banh Xeo pancakes with fresh herbs",
      "Lemongrass Chicken Claypot"
    ],
    "destinationCity": "Da Nang"
  }
];

export interface TravelHeroVideo {
  id: string;
  topic: string;
  label: string;
  icon: string;
  title: string;
  accent: string;
  subtitle: string;
  videoUrl: string;
  backupUrl: string;
  posterUrl: string;
  location: string;
  tags: string[];
}

export const TRAVEL_HERO_VIDEOS: TravelHeroVideo[] = [
  {
    id: "gujju-world-montage",
    topic: "Multi-Destination World Travel Montage",
    label: "🌍 World Travel Montage",
    icon: "globe",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/gujju-hero-clip.mp4",
    backupUrl: "/videos/dubai-skyline.mp4",
    posterUrl: "/banners/hotel-search.webp",
    location: "Global Holiday Destinations & Escapes",
    tags: ["World Travel", "Multi Destination", "Holidays"],
  },
  {
    id: "sea-coral-islands",
    topic: "Tropical Sea & Coral Islands",
    label: "🏝️ Sea & Islands",
    icon: "water",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/sea-island.mp4",
    backupUrl: "/videos/desert-safari.mp4",
    posterUrl: "/banners/hotel-search.webp",
    location: "Tropical Islands & Coral Lagoon",
    tags: ["Sea & Islands", "Tropical Paradise", "Crystal Waters"],
  },
  {
    id: "dubai-skyline",
    topic: "Dubai Skyline & World City Hubs",
    label: "🏙️ Dubai Skyline",
    icon: "building",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/dubai-skyline.mp4",
    backupUrl: "/videos/world-landmarks.mp4",
    posterUrl: "/banners/flight-search.webp",
    location: "Dubai Downtown & International Metros",
    tags: ["Dubai Skyline", "World Cities", "Luxury Escapes"],
  },
  {
    id: "desert-safari",
    topic: "Arabian Desert Dunes & Sunset Safaris",
    label: "🐪 Desert Dunes",
    icon: "sun",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/desert-safari.mp4",
    backupUrl: "/videos/cappadocia-balloons.mp4",
    posterUrl: "/banners/activities-search.webp",
    location: "Dubai Desert Safari & Dunes",
    tags: ["Desert Safari", "Sunset Dunes", "Adventure Tours"],
  },
  {
    id: "cappadocia-balloons",
    topic: "Cappadocia Hot Air Balloons Over Canyons",
    label: "🎈 Cappadocia Balloons",
    icon: "sun",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/cappadocia-balloons.mp4",
    backupUrl: "/videos/sea-island.mp4",
    posterUrl: "/banners/packages-search.webp",
    location: "Cappadocia Valleys, Turkey",
    tags: ["Hot Air Balloons", "World Landmarks", "Panoramic Sky"],
  },
  {
    id: "golden-gate",
    topic: "Golden Gate Bridge at Sunset",
    label: "🌉 World Landmarks",
    icon: "landmark",
    title: "Explore more. Worry less.",
    accent: "Travel With Confidence",
    subtitle: "",
    videoUrl: "/videos/world-landmarks.mp4",
    backupUrl: "/videos/dubai-skyline.mp4",
    posterUrl: "/banners/visa-search.webp",
    location: "San Francisco & World Coastline",
    tags: ["Golden Gate", "Iconic Landmarks", "Sunset Ocean"],
  },
];

