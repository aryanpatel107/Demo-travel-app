const fs = require('fs');
const path = require('path');

const items = [
  {
    id: 'trf-ahmedabad-statue-unity',
    brandId: 'wanderly',
    title: 'Ahmedabad Airport (AMD) to Kevadia Statue of Unity Private Transfer',
    route: 'Ahmedabad Airport (AMD) ⇄ Kevadia Ekta Nagar / Statue of Unity Hotels',
    city: 'Ahmedabad',
    country: 'India',
    transferType: 'INTERCITY',
    from: { name: 'Ahmedabad Airport (AMD)', city: 'Ahmedabad', code: 'AMD' },
    to: { name: 'Statue of Unity, Kevadia', city: 'Kevadia', code: 'EKTA' },
    distance: '198 km',
    duration: '3 hr 30 min',
    price: 3499,
    currency: 'INR',
    badge: 'Bestseller',
    rating: 4.9,
    reviewsCount: 182,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['Gujarati', 'Hindi', 'English'],
    inclusions: [
      'Fuel & highway toll taxes included',
      'Doorstep pickup from Ahmedabad Airport T1/T2 or hotel',
      'Direct drop at Tent City / Kevadia hotel / Ekta Nagar',
      'Air-conditioned clean hybrid vehicle',
      'Uniformed commercial chauffeur with name board'
    ],
    exclusions: [
      'Statue of Unity monument viewing gallery tickets',
      'Extra stops beyond 30 mins highway route diversion',
      'Driver gratuity (optional)'
    ],
    luggageRules: 'Standard 1 check-in bag (up to 23 kg) + 1 cabin handbag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg',
      '/images/transfers/trf-ahmedabad-statue-unity/2-interior.jpg',
      '/images/transfers/trf-ahmedabad-statue-unity/3-luggage.jpg',
      '/images/transfers/trf-ahmedabad-statue-unity/4-pickup.jpg',
      '/images/transfers/trf-ahmedabad-statue-unity/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'sedan-dzire-kevadia', vehicleModel: 'Maruti Suzuki Dzire', category: 'Sedan', maxPax: 4, maxBags: 2, price: 3499, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Air Conditioned', 'FastTag Toll Included', '4 Passengers + 2 Bags'] },
      { id: 'innova-hycross-kevadia', vehicleModel: 'Toyota Innova Hycross', category: 'Luxury MPV', maxPax: 6, maxBags: 4, price: 4899, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg', features: ['Captain Seats', 'Hybrid Silent Drive', '6 Passengers + 4 Bags', 'Extra Legroom'] },
      { id: 'tempo-traveller-kevadia', vehicleModel: 'Force Tempo Traveller', category: 'Minibus', maxPax: 12, maxBags: 10, price: 8499, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg', features: ['12 Pushback Seats', 'Large Luggage Boot', 'High Ceiling', 'Group Family Travel'] }
    ],
    faqs: [
      { question: 'Where will the chauffeur meet us at Ahmedabad Airport?', answer: 'Your chauffeur will wait outside Arrival Gate 2 (Terminal 1 for domestic, Terminal 2 for international) holding a prominent personalized name board with your name.' },
      { question: 'Are toll taxes and expressway charges included in the price?', answer: 'Yes, all toll taxes on the Vadodara-Ahmedabad Expressway and State Highway to Kevadia are 100% included with zero hidden fees.' },
      { question: 'Can we stop for refreshments or breakfast on the way?', answer: 'Certainly! A 30-minute stopover at standard highway food plazas (like Honest or Food Way near Anand) is included at no additional charge.' },
      { question: 'How far is the drop location from Statue of Unity entrance?', answer: 'The cab will drop you directly at your booked accommodation (Tent City 1, Tent City 2, or Kevadia Ekta Nagar hotels) or the main Visitor Center ticketing gates.' }
    ],
    reviews: [
      { authorName: 'Bharat Patel', authorLocation: 'Surat, India', rating: 5, title: 'Smooth 3.5 hour highway drive', comment: 'Hycross was extremely quiet and comfortable for our family of five with elder parents.', date: 'November 2026' },
      { authorName: 'Meera Trivedi', authorLocation: 'Ahmedabad, India', rating: 4.9, title: 'Punctual airport pickup', comment: 'Driver was waiting right at gate with our name board. Very clean car.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-dubai-airport-downtown',
    brandId: 'wanderly',
    title: 'Dubai Airport (DXB) to Downtown / Marina Private Transfer',
    route: 'Dubai International Airport (DXB) ⇄ Downtown Dubai / Dubai Marina / Palm Jumeirah',
    city: 'Dubai',
    country: 'United Arab Emirates',
    transferType: 'AIRPORT',
    from: { name: 'Dubai International Airport (DXB)', city: 'Dubai', code: 'DXB' },
    to: { name: 'Downtown Dubai & Dubai Marina Hotels', city: 'Dubai', code: 'DXB-CTY' },
    distance: '32 km',
    duration: '35 min',
    price: 2499,
    currency: 'INR',
    badge: 'Top Rated',
    rating: 4.95,
    reviewsCount: 312,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['English', 'Arabic', 'Hindi', 'Urdu'],
    inclusions: [
      'DXB terminal arrivals meet & greet with personalized tablet sign',
      'All Salik toll road charges included',
      'Luggage handling and air-conditioned luxury vehicle',
      'Flight radar delay monitoring'
    ],
    exclusions: [
      'Airport parking beyond 60 minutes',
      'Child booster seats (available on request)',
      'Driver gratuity (optional)'
    ],
    luggageRules: '1 Large suitcase (up to 28 inches) + 1 Carry-on bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-dubai-airport-downtown/1-exterior.jpg',
      '/images/transfers/trf-dubai-airport-downtown/2-interior.jpg',
      '/images/transfers/trf-dubai-airport-downtown/3-luggage.jpg',
      '/images/transfers/trf-dubai-airport-downtown/4-pickup.jpg',
      '/images/transfers/trf-dubai-airport-downtown/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'camry-dxb', vehicleModel: 'Toyota Camry', category: 'Executive Sedan', maxPax: 4, maxBags: 2, price: 2499, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Air Conditioned', 'Salik Tolls Included', 'Complimentary Water'] },
      { id: 'previa-dxb', vehicleModel: 'Toyota Previa', category: 'Family Van', maxPax: 6, maxBags: 4, price: 3899, currency: 'INR', imageUrl: '/images/transfers/trf-dubai-airport-downtown/1-exterior.jpg', features: ['Dual Sunroof', 'Large Trunk', '6 Passengers + 4 Bags', 'Spacious Cabin'] },
      { id: 'vclass-dxb', vehicleModel: 'Mercedes-Benz V-Class', category: 'Luxury VIP Van', maxPax: 7, maxBags: 6, price: 6999, currency: 'INR', imageUrl: '/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg', features: ['Nappa Leather Seating', 'Chilled Mineral Water', 'Executive VIP Experience'] }
    ],
    faqs: [
      { question: 'What happens if my flight to Dubai is delayed?', answer: 'We track your flight number in real time via live flight radar. Your complimentary 60-minute waiting window begins only after your aircraft touches down at DXB.' },
      { question: 'Are Dubai Salik toll gates included?', answer: 'Yes, all Salik electronic toll gate deductions along Sheikh Zayed Road are included with no additional charges.' }
    ],
    reviews: [
      { authorName: 'Rohan Shah', authorLocation: 'Mumbai, India', rating: 5, title: 'Flawless DXB pickup', comment: 'Chauffeur was waiting right at terminal exit with iPad displaying my name. Took Previa van, pristine condition.', date: 'November 2026' }
    ]
  },
  {
    id: 'trf-cochin-airport-munnar',
    brandId: 'wanderly',
    title: 'Cochin Airport (COK) to Munnar Hill Station Private Cab Transfer',
    route: 'Cochin International Airport (COK) ⇄ Munnar Hill Station Resorts & Tea Estates',
    city: 'Kochi',
    country: 'India',
    transferType: 'INTERCITY',
    from: { name: 'Cochin International Airport (COK)', city: 'Kochi', code: 'COK' },
    to: { name: 'Munnar Hill Station Resorts & Tea Estates', city: 'Munnar', code: 'MNR' },
    distance: '115 km',
    duration: '3 hr 45 min',
    price: 2999,
    currency: 'INR',
    badge: 'Bestseller',
    rating: 4.88,
    reviewsCount: 145,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 45,
    tollsIncluded: true,
    driverLanguages: ['Malayalam', 'English', 'Hindi', 'Tamil'],
    inclusions: [
      'All hill highway tolls and state permits included',
      'Stopovers at Cheeyappara & Valara waterfalls along the way',
      'Experienced Western Ghats hill-certified chauffeur',
      'Door-to-door drop at any Munnar resort'
    ],
    exclusions: [
      'Entry tickets to waterfalls or spice gardens',
      'Night driving surcharge beyond 10:30 PM',
      'Driver gratuity (optional)'
    ],
    luggageRules: 'Standard baggage allowance: 1 suitcase + 1 handbag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg',
      '/images/transfers/trf-cochin-airport-munnar/2-interior.jpg',
      '/images/transfers/trf-cochin-airport-munnar/3-luggage.jpg',
      '/images/transfers/trf-cochin-airport-munnar/4-pickup.jpg',
      '/images/transfers/trf-cochin-airport-munnar/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'dzire-munnar', vehicleModel: 'Maruti Suzuki Dzire', category: 'Sedan', maxPax: 4, maxBags: 2, price: 2999, currency: 'INR', imageUrl: '/images/transfers/trf-mumbai-pune-expressway/1-exterior.jpg', features: ['Comfort Suspension', 'Hill Experienced Driver', 'AC on Plains'] },
      { id: 'innova-munnar', vehicleModel: 'Toyota Innova Crysta', category: 'Premium Hill MPV', maxPax: 6, maxBags: 4, price: 4399, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['Rear AC Vents', 'High Ground Clearance', 'Panoramic Hill View Windows'] },
      { id: 'tempo-munnar', vehicleModel: 'Force Tempo Traveller', category: 'Minibus', maxPax: 12, maxBags: 8, price: 7299, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg', features: ['12 Reclining Seats', 'Family Group Audio System', 'Ample Luggage Trunk'] }
    ],
    faqs: [
      { question: 'Is the road to Munnar hilly with sharp curves?', answer: 'Yes, the ascent through Neriamangalam and Adimali features scenic mountain curves. Our drivers are hill-route specialists and drive very smoothly.' },
      { question: 'Can we stop for tea and photo sessions?', answer: 'Yes, 15 to 20 minute scenic waterfall and tea estate viewpoints are included without extra cost.' }
    ],
    reviews: [
      { authorName: 'Anand Nair', authorLocation: 'Bengaluru, India', rating: 5, title: 'Incredible misty hill drive', comment: 'Driver George was super courteous, stopped at Cheeyappara waterfall for photos.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-goa-airport-resorts',
    brandId: 'wanderly',
    title: 'Goa Dabolim / Mopa Airport to Beach Resorts',
    route: 'Goa Airport (GOX / GOI) ⇄ North & South Goa Beach Resorts & Villas',
    city: 'Goa',
    country: 'India',
    transferType: 'AIRPORT',
    from: { name: 'Goa Manohar Mopa Airport (GOX) / Dabolim (GOI)', city: 'Goa', code: 'GOX' },
    to: { name: 'North & South Goa Beach Resorts', city: 'Goa', code: 'GOA' },
    distance: '42 km',
    duration: '50 min',
    price: 1699,
    currency: 'INR',
    badge: 'Free Cancellation',
    rating: 4.82,
    reviewsCount: 219,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['English', 'Hindi', 'Konkani'],
    inclusions: [
      'Meet and greet outside arrivals gate',
      'Fixed pricing with no airport surge rates',
      'AC vehicle with spacious boot for beach bags',
      'Toll bridge and highway charges included'
    ],
    exclusions: [
      'Multiple resort drop-offs without prior booking',
      'Waiting beyond 60 minutes after actual touchdown'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-goa-airport-resorts/1-exterior.jpg',
      '/images/transfers/trf-goa-airport-resorts/2-interior.jpg',
      '/images/transfers/trf-goa-airport-resorts/3-luggage.jpg',
      '/images/transfers/trf-goa-airport-resorts/4-pickup.jpg',
      '/images/transfers/trf-goa-airport-resorts/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'sedan-goa', vehicleModel: 'Compact Sedan', category: 'Sedan', maxPax: 4, maxBags: 2, price: 1699, currency: 'INR', imageUrl: '/images/transfers/trf-jaipur-airport-city/1-exterior.jpg', features: ['Air Conditioned', 'Direct Resort Drop', 'Clean Interiors'] },
      { id: 'ertiga-goa', vehicleModel: 'Maruti Suzuki Ertiga', category: 'Compact MPV', maxPax: 6, maxBags: 3, price: 2399, currency: 'INR', imageUrl: '/images/transfers/trf-goa-airport-resorts/1-exterior.jpg', features: ['6 Seats', 'Coastal Route Experienced Driver', 'Flexible Seating'] },
      { id: 'innova-goa', vehicleModel: 'Toyota Innova Crysta', category: 'Luxury MPV', maxPax: 6, maxBags: 4, price: 3299, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['Plush Leather Seats', 'Chilled AC', 'Extra Luggage Capacity'] }
    ],
    faqs: [
      { question: 'Does this transfer cover both Mopa (GOX) and Dabolim (GOI)?', answer: 'Yes! When booking, simply select or specify whether you arrive at Mopa New Airport in North Goa or Dabolim in Central/South Goa.' },
      { question: 'Can we be dropped in South Goa (e.g. Cavelossim or Benaulim)?', answer: 'Yes, drops across all North Goa (Candolim, Calangute, Morjim) and South Goa beach belts are supported.' }
    ],
    reviews: [
      { authorName: 'Varun Joshi', authorLocation: 'Pune, India', rating: 5, title: 'No airport queue hassles', comment: 'Pre-booking was the best decision. Landed at Mopa and walked straight into our Ertiga cab.', date: 'November 2026' }
    ]
  },
  {
    id: 'trf-delhi-agra-expressway',
    brandId: 'wanderly',
    title: 'Delhi IGI Airport (DEL) to Agra Taj Mahal via Yamuna Expressway',
    route: 'Delhi IGI Airport (DEL) ⇄ Agra Taj Mahal & Heritage City Hotels',
    city: 'New Delhi',
    country: 'India',
    transferType: 'INTERCITY',
    from: { name: 'Delhi IGI Airport (DEL)', city: 'New Delhi', code: 'DEL' },
    to: { name: 'Agra Taj Mahal & City Hotels', city: 'Agra', code: 'AGR' },
    distance: '218 km',
    duration: '3 hr 15 min',
    price: 3899,
    currency: 'INR',
    badge: 'Fastest',
    rating: 4.92,
    reviewsCount: 268,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['English', 'Hindi'],
    inclusions: [
      'Yamuna Expressway toll taxes both ways included',
      'State transport entry tax (UP state tax) included',
      'Direct terminal pickup at DEL T3/T1',
      'Professional uniformed driver with expressway experience'
    ],
    exclusions: [
      'Taj Mahal monument admission tickets',
      'Local Agra city sightseeing beyond hotel drop'
    ],
    luggageRules: '2 Bags per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg',
      '/images/transfers/trf-delhi-agra-expressway/2-interior.jpg',
      '/images/transfers/trf-delhi-agra-expressway/3-luggage.jpg',
      '/images/transfers/trf-delhi-agra-expressway/4-pickup.jpg',
      '/images/transfers/trf-delhi-agra-expressway/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'camry-agra', vehicleModel: 'Toyota Camry', category: 'Executive Sedan', maxPax: 4, maxBags: 2, price: 3899, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Smooth Expressway Cruise', 'FastTag Toll Included', 'Phone Charging'] },
      { id: 'hycross-agra', vehicleModel: 'Toyota Innova Hycross', category: 'Luxury MPV', maxPax: 6, maxBags: 4, price: 5499, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg', features: ['Captain Seats', 'Hybrid Silent Suspension', '6 Passengers'] },
      { id: 'tempo-agra', vehicleModel: 'Force Tempo Traveller', category: 'Minibus', maxPax: 12, maxBags: 10, price: 8999, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg', features: ['Large Luggage Bay', 'Air Conditioned Cabin', 'Family Group Travel'] }
    ],
    faqs: [
      { question: 'Are the Yamuna Expressway toll charges included?', answer: 'Yes, all Yamuna Expressway tolls (approx ₹450-₹900 depending on vehicle class) plus Uttar Pradesh commercial passenger road tax are fully covered.' }
    ],
    reviews: [
      { authorName: 'Kunal Mathur', authorLocation: 'Delhi, India', rating: 5, title: 'Speedy highway trip', comment: 'Driver maintained steady 100 km/h limit on Yamuna Expressway. Reached Agra hotel in 3 hours flat.', date: 'November 2026' }
    ]
  },
  {
    id: 'trf-mumbai-pune-expressway',
    brandId: 'wanderly',
    title: 'Mumbai Airport (BOM) to Pune City Chauffeur Cab via Expressway',
    route: 'Mumbai Airport (BOM) ⇄ Pune City / Hinjewadi IT Park / Koregaon Park',
    city: 'Mumbai',
    country: 'India',
    transferType: 'INTERCITY',
    from: { name: 'Mumbai Airport (BOM)', city: 'Mumbai', code: 'BOM' },
    to: { name: 'Pune City / Hinjewadi IT Park / Koregaon Park', city: 'Pune', code: 'PNQ' },
    distance: '155 km',
    duration: '2 hr 50 min',
    price: 2799,
    currency: 'INR',
    badge: 'Top Rated',
    rating: 4.86,
    reviewsCount: 194,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['Marathi', 'Hindi', 'English'],
    inclusions: [
      'Mumbai-Pune Expressway toll gate charges included',
      'Doorstep pickup at BOM T2/T1',
      'Drop anywhere in Pune municipal limits / Hinjewadi',
      'Clean sanitized AC vehicle'
    ],
    exclusions: [
      'Waiting charges beyond 60 mins at airport',
      'Additional drop-offs in different suburbs'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-mumbai-pune-expressway/1-exterior.jpg',
      '/images/transfers/trf-mumbai-pune-expressway/2-interior.jpg',
      '/images/transfers/trf-mumbai-pune-expressway/3-luggage.jpg',
      '/images/transfers/trf-mumbai-pune-expressway/4-pickup.jpg',
      '/images/transfers/trf-mumbai-pune-expressway/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'dzire-pune', vehicleModel: 'Maruti Suzuki Dzire', category: 'Sedan', maxPax: 4, maxBags: 2, price: 2799, currency: 'INR', imageUrl: '/images/transfers/trf-mumbai-pune-expressway/1-exterior.jpg', features: ['FastTag Included', 'Air Conditioned', 'Reliable Highway Drive'] },
      { id: 'crysta-pune', vehicleModel: 'Toyota Innova Crysta', category: 'Executive MPV', maxPax: 6, maxBags: 4, price: 4199, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['Captain Seats', 'Smooth Ghat Section Drive', 'Spacious Cabin'] },
      { id: 'mercedes-pune', vehicleModel: 'Mercedes-Benz E-Class', category: 'Luxury Executive Sedan', maxPax: 4, maxBags: 3, price: 8500, currency: 'INR', imageUrl: '/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg', features: ['VIP Chauffeur', 'Leather Seating', 'Bottled Water'] }
    ],
    faqs: [
      { question: 'Is the Expressway toll included?', answer: 'Yes, the full toll for the Yashwantrao Chavan Mumbai-Pune Expressway is included.' }
    ],
    reviews: [
      { authorName: 'Kishore Vora', authorLocation: 'Rajkot, India', rating: 4.8, title: 'Safe ghat driving', comment: 'Clean car and very safe driver through the Khandala ghats on Expressway.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-singapore-changi-hotel',
    brandId: 'wanderly',
    title: 'Singapore Changi Airport (SIN) to City / Sentosa Executive Van',
    route: 'Singapore Changi Airport (SIN) ⇄ Marina Bay / Orchard / Sentosa Resorts',
    city: 'Singapore',
    country: 'Singapore',
    transferType: 'AIRPORT',
    from: { name: 'Singapore Changi Airport (SIN)', city: 'Singapore', code: 'SIN' },
    to: { name: 'Marina Bay, Orchard Road & Sentosa Island Resorts', city: 'Singapore', code: 'SIN-CTY' },
    distance: '24 km',
    duration: '28 min',
    price: 3200,
    currency: 'INR',
    badge: 'Bestseller',
    rating: 4.94,
    reviewsCount: 388,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['English', 'Mandarin', 'Malay'],
    inclusions: [
      'Meet and Greet with name sign inside Terminal 1/2/3/4 arrivals',
      'All ERP electronic road tolls & Sentosa island entry gantry included',
      'Complimentary 60 mins flight delay buffer',
      'Spacious luxury interior with USB charging'
    ],
    exclusions: [
      'Late midnight surcharge between 00:00 - 06:00 (if booked after hours)',
      'Additional unscheduled stops'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg',
      '/images/transfers/trf-singapore-changi-hotel/2-interior.jpg',
      '/images/transfers/trf-singapore-changi-hotel/3-luggage.jpg',
      '/images/transfers/trf-singapore-changi-hotel/4-pickup.jpg',
      '/images/transfers/trf-singapore-changi-hotel/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'sedan-sin', vehicleModel: 'Executive Sedan', category: 'Sedan', maxPax: 4, maxBags: 2, price: 3200, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Air Conditioned', 'ERP Tolls Included', 'Changi Terminal Meet'] },
      { id: 'vclass-sin', vehicleModel: 'Mercedes-Benz V-Class', category: 'Luxury VIP Van', maxPax: 7, maxBags: 6, price: 5800, currency: 'INR', imageUrl: '/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg', features: ['7 VIP Seats', 'Sentosa Island Toll Included', 'Executive Chauffeur'] },
      { id: 'maxi-sin', vehicleModel: 'MaxiCab Passenger Van', category: 'Passenger Van', maxPax: 9, maxBags: 7, price: 7200, currency: 'INR', imageUrl: '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg', features: ['9 Seats', 'Huge Cargo Boot', 'Ideal for Families with Strollers'] }
    ],
    faqs: [
      { question: 'Is the Sentosa island admission toll included?', answer: 'Yes, when booking a drop at any Sentosa resort or hotel, the island gateway toll fee is 100% absorbed.' }
    ],
    reviews: [
      { authorName: 'Priya Sundaram', authorLocation: 'Chennai, India', rating: 5, title: 'Super smooth Changi transfer', comment: 'Our V-Class van was waiting as we stepped out of T3. Very clean, cold AC.', date: 'November 2026' }
    ]
  },
  {
    id: 'trf-bali-denpasar-ubud',
    brandId: 'wanderly',
    title: 'Bali Ngurah Rai Airport (DPS) to Ubud / Seminyak Private Chauffeur',
    route: 'Denpasar Airport (DPS) ⇄ Ubud / Seminyak / Nusa Dua / Canggu Resorts',
    city: 'Bali',
    country: 'Indonesia',
    transferType: 'AIRPORT',
    from: { name: 'Bali Ngurah Rai Airport (DPS)', city: 'Denpasar', code: 'DPS' },
    to: { name: 'Ubud Cultural Valley & Seminyak Coastal Villas', city: 'Bali', code: 'DPS-UBD' },
    distance: '38 km',
    duration: '1 hr 15 min',
    price: 1799,
    currency: 'INR',
    badge: 'Top Rated',
    rating: 4.91,
    reviewsCount: 227,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 75,
    tollsIncluded: true,
    driverLanguages: ['Indonesian', 'English'],
    inclusions: [
      'Airport international exit hall pickup with personalized name board',
      'Bali Mandara sea-crossing highway toll included',
      'Air-conditioned modern MPV with bottled water',
      'Driver assisted luggage transfer'
    ],
    exclusions: [
      'Drop off in remote North Bali / Lovina without prior surcharge',
      'Sim card activation waiting (available as add-on)'
    ],
    luggageRules: '1 Suitcase + 1 Backpack per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-bali-denpasar-ubud/1-exterior.jpg',
      '/images/transfers/trf-bali-denpasar-ubud/2-interior.jpg',
      '/images/transfers/trf-bali-denpasar-ubud/3-luggage.jpg',
      '/images/transfers/trf-bali-denpasar-ubud/4-pickup.jpg',
      '/images/transfers/trf-bali-denpasar-ubud/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'avanza-bali', vehicleModel: 'Toyota Avanza', category: 'Compact MPV', maxPax: 5, maxBags: 3, price: 1799, currency: 'INR', imageUrl: '/images/transfers/trf-bali-denpasar-ubud/1-exterior.jpg', features: ['Air Conditioned', 'Bali Toll Included', 'Friendly English Chauffeur'] },
      { id: 'innova-bali', vehicleModel: 'Toyota Innova Reborn', category: 'Luxury MPV', maxPax: 6, maxBags: 4, price: 2699, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['Plush Interior', 'Higher Comfort for Winding Roads', 'Bottled Mineral Water'] },
      { id: 'hiace-bali', vehicleModel: 'Toyota Hiace VIP Van', category: 'Passenger Van', maxPax: 10, maxBags: 8, price: 4500, currency: 'INR', imageUrl: '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg', features: ['10 Passengers', 'Surfboard & Luggage Capacity', 'Great for Groups'] }
    ],
    faqs: [
      { question: 'Where do we find the driver at Bali Airport?', answer: 'After clearing customs and baggage claim, walk into the outdoor arrivals meeting zone. Your driver will hold a prominent name sign with the Gujju Tours / Wanderly logo.' }
    ],
    reviews: [
      { authorName: 'Deepak Merchant', authorLocation: 'Surat, India', rating: 5, title: 'Wayan our driver was amazing', comment: 'Very pleasant ride to our Ubud resort. Cold bottled water and cold towels in car.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-bangkok-suvarnabhumi-pattaya',
    brandId: 'wanderly',
    title: 'Bangkok Suvarnabhumi Airport (BKK) to Pattaya Hotel Private Transfer',
    route: 'Bangkok Suvarnabhumi Airport (BKK) ⇄ Pattaya Beachfront Hotels & Jomtien',
    city: 'Bangkok',
    country: 'Thailand',
    transferType: 'INTERCITY',
    from: { name: 'Bangkok Suvarnabhumi Airport (BKK)', city: 'Bangkok', code: 'BKK' },
    to: { name: 'Pattaya Beachfront Hotels & Jomtien Resorts', city: 'Pattaya', code: 'PYX' },
    distance: '122 km',
    duration: '1 hr 35 min',
    price: 2699,
    currency: 'INR',
    badge: 'Fastest',
    rating: 4.87,
    reviewsCount: 163,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['Thai', 'English'],
    inclusions: [
      'Motorway Route 7 elevated highway tolls all included',
      'Gate 3 / 4 meeting point inside Suvarnabhumi air-conditioned arrivals',
      'Direct hotel drop to Pattaya City or Jomtien Beach',
      'Safe commercial driver with GPS navigation'
    ],
    exclusions: [
      'Ferry tickets to Koh Larn island',
      'Driver gratuity (optional)'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg',
      '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/2-interior.jpg',
      '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/3-luggage.jpg',
      '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/4-pickup.jpg',
      '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'camry-bkk', vehicleModel: 'Toyota Camry', category: 'Sedan', maxPax: 4, maxBags: 2, price: 2699, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Air Conditioned', 'Highway 7 Tolls Included', 'Smooth Highway Ride'] },
      { id: 'innova-bkk', vehicleModel: 'Toyota Innova', category: 'Family MPV', maxPax: 6, maxBags: 4, price: 3799, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-statue-unity/1-exterior.jpg', features: ['Spacious Cabin', '6 Passengers + 4 Bags', 'Reclining Seats'] },
      { id: 'commuter-bkk', vehicleModel: 'Toyota Commuter VIP', category: 'Passenger Van', maxPax: 10, maxBags: 8, price: 5499, currency: 'INR', imageUrl: '/images/transfers/trf-bangkok-suvarnabhumi-pattaya/1-exterior.jpg', features: ['10 High-Roof Seats', 'Family Group Space', 'Rear AC Vents'] }
    ],
    faqs: [
      { question: 'Are toll fees for Highway 7 included?', answer: 'Yes, both toll booths along Motorway Route 7 are prepaid by the driver.' }
    ],
    reviews: [
      { authorName: 'Naveen Aggarwal', authorLocation: 'Delhi, India', rating: 4.8, title: 'Great ride directly to Pattaya', comment: 'Took exactly 90 minutes. Smooth and comfortable drive.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-ahmedabad-somnath-dwarka',
    brandId: 'wanderly',
    title: 'Ahmedabad to Dwarka & Somnath Temple Circuit Private Tempo Traveller',
    route: 'Ahmedabad City / Airport (AMD) ⇄ Dwarkadhish & Somnath Jyotirlinga Circuit',
    city: 'Ahmedabad',
    country: 'India',
    transferType: 'INTERCITY',
    from: { name: 'Ahmedabad City / Airport (AMD)', city: 'Ahmedabad', code: 'AMD' },
    to: { name: 'Dwarkadhish Temple & Somnath Jyotirlinga Circuit', city: 'Dwarka', code: 'DWK' },
    distance: '450 km',
    duration: '8 hr 30 min',
    price: 9999,
    currency: 'INR',
    badge: 'Bestseller',
    rating: 4.93,
    reviewsCount: 94,
    meetAndGreet: true,
    flightTracking: false,
    freeWaitingMinutes: 30,
    tollsIncluded: true,
    driverLanguages: ['Gujarati', 'Hindi', 'English'],
    inclusions: [
      'All Saurashtra highway toll gates and state tax included',
      'Doorstep pickup from Ahmedabad residence or airport',
      'Spacious pushback seats with ample aisle room for elderly pilgrims',
      'Experienced driver familiar with temple darshan timings'
    ],
    exclusions: [
      'VIP Darshan passes at Somnath or Dwarka',
      'Driver night stay allowance if multi-day extended',
      'Temple guide fees'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg',
      '/images/transfers/trf-ahmedabad-somnath-dwarka/2-interior.jpg',
      '/images/transfers/trf-ahmedabad-somnath-dwarka/3-luggage.jpg',
      '/images/transfers/trf-ahmedabad-somnath-dwarka/4-pickup.jpg',
      '/images/transfers/trf-ahmedabad-somnath-dwarka/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'tempo-12-dwarka', vehicleModel: 'Force Tempo Traveller 12-Seater', category: 'Minibus', maxPax: 12, maxBags: 10, price: 9999, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg', features: ['12 Pushback Seats', 'Stereo System for Bhajans', 'Spacious Pilgrimage Vehicle'] },
      { id: 'tempo-17-dwarka', vehicleModel: 'Luxury Tempo Traveller 17-Seater', category: 'Executive Minibus', maxPax: 17, maxBags: 14, price: 13499, currency: 'INR', imageUrl: '/images/transfers/trf-ahmedabad-somnath-dwarka/1-exterior.jpg', features: ['17 Executive Seats', 'Individual AC Vents', 'Large Separate Trunk'] },
      { id: 'innova-dwarka', vehicleModel: 'Toyota Innova Crysta', category: 'Family MPV', maxPax: 6, maxBags: 4, price: 6899, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['Captain Seats', 'Smooth Long Distance Drive', 'Fast Highway Speed'] }
    ],
    faqs: [
      { question: 'Is this vehicle suitable for elderly family members?', answer: 'Yes, our Tempo Travellers have low step entry, wide pushback seats, and ample legroom specifically suited for senior citizens on pilgrimage.' }
    ],
    reviews: [
      { authorName: 'Hasmukhbhai Shah', authorLocation: 'Vadodara, India', rating: 5, title: 'Best pilgrimage experience', comment: 'Booked 17 seater tempo traveller for 14 family members. Driver knew all the best highway restaurants.', date: 'November 2026' }
    ]
  },
  {
    id: 'trf-jaipur-airport-city',
    brandId: 'wanderly',
    title: 'Jaipur Airport (JAI) to Heritage Palaces & City Hotels',
    route: 'Jaipur Airport (JAI) ⇄ Rambagh / Jai Mahal / Amer & Heritage Palaces',
    city: 'Jaipur',
    country: 'India',
    transferType: 'AIRPORT',
    from: { name: 'Jaipur International Airport (JAI)', city: 'Jaipur', code: 'JAI' },
    to: { name: 'Jaipur City, Amer & Heritage Palace Resorts', city: 'Jaipur', code: 'JAI-CTY' },
    distance: '18 km',
    duration: '25 min',
    price: 1299,
    currency: 'INR',
    badge: 'Free Cancellation',
    rating: 4.85,
    reviewsCount: 118,
    meetAndGreet: true,
    flightTracking: true,
    freeWaitingMinutes: 60,
    tollsIncluded: true,
    driverLanguages: ['Hindi', 'English', 'Rajasthani'],
    inclusions: [
      'Meet and greet with welcome name placard at Jaipur terminal',
      'Direct drop at Rambagh, Jai Mahal, Amer heritage hotel or homestay',
      'All parking & airport access tolls included',
      'Polite and knowledgeable local chauffeur'
    ],
    exclusions: [
      'City heritage monument entry tickets',
      'Diversion stops beyond 20 minutes'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-jaipur-airport-city/1-exterior.jpg',
      '/images/transfers/trf-jaipur-airport-city/2-interior.jpg',
      '/images/transfers/trf-jaipur-airport-city/3-luggage.jpg',
      '/images/transfers/trf-jaipur-airport-city/4-pickup.jpg',
      '/images/transfers/trf-jaipur-airport-city/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'etios-jaipur', vehicleModel: 'Toyota Etios / Dzire', category: 'Sedan', maxPax: 4, maxBags: 2, price: 1299, currency: 'INR', imageUrl: '/images/transfers/trf-jaipur-airport-city/1-exterior.jpg', features: ['Clean Chilled AC', 'Jaipur Airport Pickup', 'Fixed Guaranteed Rate'] },
      { id: 'innova-jaipur', vehicleModel: 'Toyota Innova Crysta', category: 'Royal SUV', maxPax: 6, maxBags: 4, price: 2199, currency: 'INR', imageUrl: '/images/transfers/trf-cochin-airport-munnar/1-exterior.jpg', features: ['6 Seats', 'Palace & Heritage Resort Drop', 'Luggage Assistance'] },
      { id: 'mercedes-jaipur', vehicleModel: 'Mercedes-Benz E-Class', category: 'Luxury Executive Sedan', maxPax: 4, maxBags: 3, price: 5500, currency: 'INR', imageUrl: '/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg', features: ['Royal Chauffeur Service', 'Luxury Interior', 'Chilled Bottled Water'] }
    ],
    faqs: [
      { question: 'Can the driver drop us at Amer / Kukas luxury heritage hotels?', answer: 'Yes, transfers extend to all suburban palace resorts including Leela Palace, Fairmont, and Rambagh Palace.' }
    ],
    reviews: [
      { authorName: 'Pooja Chhabra', authorLocation: 'Delhi, India', rating: 5, title: 'Royal treatment', comment: 'Driver was waiting with a placard and warm Namaste. Very smooth drive to our hotel in C-Scheme.', date: 'October 2026' }
    ]
  },
  {
    id: 'trf-dubai-abu-dhabi-intercity',
    brandId: 'wanderly',
    title: 'Dubai Hotels to Abu Dhabi Grand Mosque & Yas Island Transfer',
    route: 'Dubai Downtown / Marina Hotels ⇄ Sheikh Zayed Grand Mosque & Yas Island',
    city: 'Dubai',
    country: 'United Arab Emirates',
    transferType: 'INTERCITY',
    from: { name: 'Dubai Downtown / Marina Hotels', city: 'Dubai', code: 'DXB' },
    to: { name: 'Sheikh Zayed Grand Mosque & Yas Island Abu Dhabi', city: 'Abu Dhabi', code: 'AUH' },
    distance: '138 km',
    duration: '1 hr 25 min',
    price: 4499,
    currency: 'INR',
    badge: 'Top Rated',
    rating: 4.95,
    reviewsCount: 205,
    meetAndGreet: true,
    flightTracking: false,
    freeWaitingMinutes: 30,
    tollsIncluded: true,
    driverLanguages: ['English', 'Arabic', 'Hindi'],
    inclusions: [
      'Door-to-door hotel pickup from any Dubai hotel/residence',
      'All Sheikh Zayed road Salik tolls & Abu Dhabi Darb tolls included',
      'Direct drop at Sheikh Zayed Grand Mosque / Yas Island theme parks',
      'Luxury air-conditioned high-speed highway cruiser'
    ],
    exclusions: [
      'Ferrari World / Warner Bros theme park tickets',
      'Grand Mosque audio tour headset rental'
    ],
    luggageRules: '1 Large suitcase + 1 cabin bag per passenger.',
    cancellationPolicy: 'Free cancellation up to 24 hours before pickup time.',
    images: [
      '/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg',
      '/images/transfers/trf-dubai-abu-dhabi-intercity/2-interior.jpg',
      '/images/transfers/trf-dubai-abu-dhabi-intercity/3-luggage.jpg',
      '/images/transfers/trf-dubai-abu-dhabi-intercity/4-pickup.jpg',
      '/images/transfers/trf-dubai-abu-dhabi-intercity/5-route.jpg'
    ],
    vehicleOptions: [
      { id: 'camry-ad', vehicleModel: 'Toyota Camry', category: 'Executive Sedan', maxPax: 4, maxBags: 2, price: 4499, currency: 'INR', imageUrl: '/images/transfers/trf-delhi-agra-expressway/1-exterior.jpg', features: ['Salik & Darb Tolls Included', 'Highway Cruise Comfort', 'Complimentary Water'] },
      { id: 'mercedes-ad', vehicleModel: 'Mercedes-Benz E-Class', category: 'Luxury VIP Sedan', maxPax: 4, maxBags: 3, price: 7999, currency: 'INR', imageUrl: '/images/transfers/trf-dubai-abu-dhabi-intercity/1-exterior.jpg', features: ['Obsidian Black VIP Sedan', 'Leather Seats', 'Chilled Refreshments'] },
      { id: 'vclass-ad', vehicleModel: 'Mercedes-Benz V-Class', category: 'Luxury VIP Van', maxPax: 7, maxBags: 6, price: 9999, currency: 'INR', imageUrl: '/images/transfers/trf-singapore-changi-hotel/1-exterior.jpg', features: ['7 VIP Captain Seats', 'Yas Island Drop', 'Spacious Family Touring'] }
    ],
    faqs: [
      { question: 'Are both Dubai Salik and Abu Dhabi Darb tolls included?', answer: 'Yes! All road toll charges between the Emirates of Dubai and Abu Dhabi are 100% included.' }
    ],
    reviews: [
      { authorName: 'Tariq Al-Mansoor', authorLocation: 'Dubai, UAE', rating: 5, title: 'Excellent Abu Dhabi trip', comment: 'Booked the Mercedes E-Class for our trip to Grand Mosque. Top tier service and very courteous driver.', date: 'November 2026' }
    ]
  }
];

fs.writeFileSync('travel-app/data/seedTransfers.json', JSON.stringify(items, null, 2));
console.log('Saved 12 realistic transfer seed items to travel-app/data/seedTransfers.json');

