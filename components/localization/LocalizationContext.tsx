"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export type CurrencyCode = "INR" | "AED" | "USD" | "EUR" | "GBP";
export type LanguageCode = "EN" | "HI" | "GU" | "AR";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rateFromINR: number; // 1 INR in this currency
  flag: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: "INR", label: "Indian Rupee", symbol: "₹", rateFromINR: 1.0, flag: "🇮🇳" },
  AED: { code: "AED", label: "UAE Dirham", symbol: "AED ", rateFromINR: 0.044, flag: "🇦🇪" },
  USD: { code: "USD", label: "US Dollar", symbol: "$", rateFromINR: 0.012, flag: "🇺🇸" },
  EUR: { code: "EUR", label: "Euro", symbol: "€", rateFromINR: 0.011, flag: "🇪🇺" },
  GBP: { code: "GBP", label: "British Pound", symbol: "£", rateFromINR: 0.0095, flag: "🇬🇧" },
};

export interface LanguageConfig {
  code: LanguageCode;
  label: string;
  flag: string;
  direction: "ltr" | "rtl";
}

export const LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  EN: { code: "EN", label: "English", flag: "🇬🇧", direction: "ltr" },
  HI: { code: "HI", label: "हिन्दी", flag: "🇮🇳", direction: "ltr" },
  GU: { code: "GU", label: "ગુજરાતી", flag: "🇮🇳", direction: "ltr" },
  AR: { code: "AR", label: "العربية", flag: "🇦🇪", direction: "rtl" },
};

// Comprehensive UI translations dictionary
const DICTIONARY: Record<LanguageCode, Record<string, string>> = {
  EN: {
    // Nav & Modules
    "nav.hotels": "Hotels",
    "nav.tours": "Attractions & Tours",
    "nav.packages": "Holiday Packages",
    "nav.flights": "Flights",
    "nav.transfers": "Airport Transfers",
    "nav.visas": "Visas",
    "nav.restaurants": "Restaurants",
    "nav.buildPackage": "Custom Packages",
    "nav.cruises": "Cruises",
    "nav.carRental": "Car Rental",
    "nav.myBookings": "My Bookings",
    "nav.wishlist": "Wishlist",
    "nav.login": "Login",
    "nav.logout": "Logout",
    "nav.member": "Member",
    // Hero & Taglines
    "hero.tagline": "Explore more. Worry less.",
    "hero.accent": "Travel With Confidence",
    "hero.subtitle": "Handcrafted holiday packages, best hotel rates, seamless visa services, and 24/7 on-ground assistance.",
    // Search & Actions
    "action.search": "Search",
    "action.searchHotels": "Search Hotels",
    "action.searchTours": "Search Attractions",
    "action.searchPackages": "Search Holidays",
    "action.searchFlights": "Search Flights",
    "action.searchTransfers": "Search Transfers",
    "action.bookNow": "Book Now",
    "action.confirmTickets": "Confirm & Get Tickets",
    "action.confirmReserve": "Confirm & Reserve",
    "action.cancel": "Cancel",
    "action.cancelBooking": "Cancel Reservation",
    "action.returnBookings": "Return to My Bookings",
    // Field Labels
    "field.destination": "Destination",
    "field.nationality": "Nationality",
    "field.dates": "Dates",
    "field.checkIn": "Check-In",
    "field.checkOut": "Check-Out",
    "field.guests": "Guests",
    "field.travelers": "Travelers",
    "field.pickup": "Pick-up Location",
    "field.dropoff": "Drop-off Location",
    "field.flightFrom": "From (Origin)",
    "field.flightTo": "To (Destination)",
    // Common Perks & Badges
    "perk.bestPrice": "Best Price Guarantee",
    "perk.support": "24/7 Dedicated Support",
    "perk.jainFood": "Jain & Veg Meals Care",
    "perk.instant": "Instant Confirmation",
    "perk.freeCancel": "Free Cancellation",
    // Statuses
    "status.confirmed": "Confirmed",
    "status.cancelled": "Cancelled",
    "status.tableReserved": "Table Reserved",
    "status.applicationSubmitted": "Application Submitted",
    "status.pendingPayment": "Pending Payment",
    // Cards, Pricing & Common CTAs
    "label.from": "From",
    "label.inquire": "Inquire",
    "label.startsFrom": "Starts From",
    "label.fare": "Fare",
    "label.priceOnRequest": "Price on request",
    "label.govtServiceFee": "Govt & Service Fee",
    "label.processing": "Processing",
    "label.perNight": "per night",
    "label.person": "person",
    "label.perPerson": "per person",
    "label.day": "day",
    "label.vehicle": "vehicle",
    "label.seats": "Seats",
    "label.luggage": "Luggage",
    "label.bags": "Bags",
    "label.night": "night",
    "label.nights": "nights",
    "label.dayCruise": "Day Cruise",
    "label.yearRound": "Year-round",
    "label.nextSailing": "Next sailing",
    "label.flightsFrom": "Flights from",
    "label.relatedSearches": "Related Searches",
    "label.more": "More",
    "label.allRoutes": "All Routes",
    "label.rooms": "Rooms",
    "label.adults": "Adults",
    "label.children": "Children",
    "label.selectDate": "Select date",
    "label.selectNationality": "Select Nationality",
    "label.occupancyUnits": "Occupancy & Units",
    "label.oneWay": "One Way",
    "label.roundTrip": "Round Trip",
    "label.done": "Done",
    "action.viewAll": "View All",
    "action.viewDetails": "View Details",
    "action.viewSailing": "View Sailing",
    "action.viewMenu": "View Menu",
    "action.viewPackage": "View Package",
    "action.bookFlight": "Book Flight",
    "action.bookTransfer": "Book Transfer",
    "action.applyNow": "Apply Now",
    "action.enquire": "Enquire",
    "action.checkVisa": "Check Visa",
    "action.findRestaurants": "Find Restaurants",
    "action.searchCruises": "Search Cruises",
    "action.buildPackage": "Build Custom Package",
    "action.searchExperiences": "Search Experiences",
    "field.whereGoing": "Where are you going?",
    "field.cityAirportLandmark": "City, Airport or Landmark",
    "field.guestsRooms": "Guests & Rooms",
    "field.passengers": "Passengers",
    "field.searchDestPlaceholder": "Search cities, attractions, or day tours...",
    "field.destExperience": "Destination or Experience",
    // Auth Modal
    "auth.signInTitle": "Sign in to continue",
    "auth.createAccount": "Create Account",
    "auth.signInSubtitle": "Sign in right here without losing your progress",
    "auth.createSubtitle": "Create your account without leaving this page",
    "auth.continueGoogle": "Continue with Google",
    "auth.continueFacebook": "Continue with Facebook",
    "auth.or": "OR",
    // Footer
    "footer.resources": "Resources",
    "footer.quickLinks": "Quick Links",
    "footer.connect": "Connect with Us",
    "footer.noBookingFees": "No Booking Fees",
    "footer.noBookingFeesDesc": "We charge 0% booking fee or hidden charges when you make a reservation with us.",
    "footer.bestPrice": "Best Price Guarantee",
    "footer.bestPriceDesc": "Found a better price elsewhere for the same trip? Send us the quote and we'll match it!",
    "footer.happyCustomers": "1000+ Happy Customers",
    "footer.happyCustomersDesc": "Thousands of verified reviews and rating from happy customers who used our travel services.",
    "footer.rights": "All Rights Reserved",
    "footer.developedBy": "Design and Developed by",
    "footer.chatWhatsApp": "Chat with us",
  },
  HI: {
    "nav.hotels": "होटल",
    "nav.tours": "टूर्स और आकर्षण",
    "nav.packages": "हॉलिडे पैकेज",
    "nav.flights": "उड़ानें",
    "nav.transfers": "एयरपोर्ट ट्रांसफर",
    "nav.visas": "वीज़ा सेवाएं",
    "nav.restaurants": "रेस्तरां",
    "nav.buildPackage": "कस्टम पैकेज",
    "nav.cruises": "क्रूज़",
    "nav.carRental": "कार रेंटल",
    "nav.myBookings": "मेरी बुकिंग्स",
    "nav.wishlist": "पसंदीदा सूची",
    "nav.login": "लॉग इन",
    "nav.logout": "लॉग आउट",
    "nav.member": "सदस्य",
    "hero.tagline": "अधिक घूमें। कम चिंता करें।",
    "hero.accent": "विश्वास के साथ यात्रा करें",
    "hero.subtitle": "सर्वश्रेष्ठ होटल दरें, हॉलिडे पैकेज, त्वरित वीज़ा सहायता और 24/7 समर्पित सहायता।",
    "action.search": "खोजें",
    "action.searchHotels": "होटल खोजें",
    "action.searchTours": "टूर्स खोजें",
    "action.searchPackages": "हॉलिडे खोजें",
    "action.searchFlights": "उड़ानें खोजें",
    "action.searchTransfers": "ट्रांसफर खोजें",
    "action.bookNow": "अभी बुक करें",
    "action.confirmTickets": "पुष्टि करें और टिकट लें",
    "action.confirmReserve": "पुष्टि करें और बुक करें",
    "action.cancel": "रद्द करें",
    "action.cancelBooking": "बुकिंग रद्द करें",
    "action.returnBookings": "मेरी बुकिंग्स पर वापस जाएं",
    "field.destination": "गंतव्य",
    "field.nationality": "राष्ट्रीयता",
    "field.dates": "तिथियां",
    "field.checkIn": "चेक-इन",
    "field.checkOut": "चेक-आउट",
    "field.guests": "अतिथि",
    "field.travelers": "यात्री",
    "field.pickup": "पिक-अप स्थान",
    "field.dropoff": "ड्रॉप-ऑफ स्थान",
    "field.flightFrom": "कहाँ से",
    "field.flightTo": "कहाँ तक",
    "perk.bestPrice": "सर्वोत्तम मूल्य गारंटी",
    "perk.support": "24/7 समर्पित सहायता",
    "perk.jainFood": "जैन व शुद्ध शाकाहारी भोजन व्यवस्था",
    "perk.instant": "तुरंत पुष्टि वाउचर",
    "perk.freeCancel": "मुफ्त रद्दीकरण",
    "status.confirmed": "पुष्टित",
    "status.cancelled": "रद्द किया गया",
    "status.tableReserved": "टेबल आरक्षित",
    "status.applicationSubmitted": "आवेदन जमा हुआ",
    "status.pendingPayment": "भुगतान लंबित",
    "label.from": "शुरुआती कीमत",
    "label.inquire": "पूछताछ",
    "label.startsFrom": "शुरुआती किराया",
    "label.fare": "किराया",
    "label.priceOnRequest": "अनुरोध पर मूल्य",
    "label.govtServiceFee": "सरकारी व सेवा शुल्क",
    "label.processing": "प्रोसेसिंग",
    "label.perNight": "प्रति रात",
    "label.person": "व्यक्ति",
    "label.perPerson": "प्रति व्यक्ति",
    "label.day": "दिन",
    "label.vehicle": "वाहन",
    "label.seats": "सीटें",
    "label.luggage": "सामान",
    "label.bags": "बैग",
    "label.night": "रात",
    "label.nights": "रातें",
    "label.dayCruise": "डे क्रूज़",
    "label.yearRound": "पूरे वर्ष उपलब्ध",
    "label.nextSailing": "अगली यात्रा",
    "label.flightsFrom": "उड़ानें यहाँ से:",
    "label.relatedSearches": "संबंधित खोजें",
    "label.more": "अधिक",
    "label.allRoutes": "सभी रूट्स",
    "label.rooms": "कमरे",
    "label.adults": "वयस्क",
    "label.children": "बच्चे",
    "label.selectDate": "तारीख चुनें",
    "label.selectNationality": "राष्ट्रीयता चुनें",
    "label.occupancyUnits": "अतिथि और कमरे",
    "label.oneWay": "एकतरफा",
    "label.roundTrip": "राउंड ट्रिप",
    "label.done": "हो गया",
    "action.viewAll": "सभी देखें",
    "action.viewDetails": "विवरण देखें",
    "action.viewSailing": "सेल देखें",
    "action.viewMenu": "मेनू देखें",
    "action.viewPackage": "पैकेज देखें",
    "action.bookFlight": "फ्लाइट बुक करें",
    "action.bookTransfer": "ट्रांसफर बुक करें",
    "action.applyNow": "अभी आवेदन करें",
    "action.enquire": "पूछताछ करें",
    "action.checkVisa": "वीज़ा जांचें",
    "action.findRestaurants": "रेस्तरां खोजें",
    "action.searchCruises": "क्रूज़ खोजें",
    "action.buildPackage": "कस्टम पैकेज बनाएं",
    "action.searchExperiences": "अनुभव खोजें",
    "field.whereGoing": "आप कहाँ जा रहे हैं?",
    "field.cityAirportLandmark": "शहर, हवाई अड्डा या स्थान",
    "field.guestsRooms": "अतिथि और कमरे",
    "field.passengers": "यात्री",
    "field.searchDestPlaceholder": "शहर, आकर्षण या डे टूर खोजें...",
    "field.destExperience": "गंतव्य या अनुभव",
    "auth.signInTitle": "जारी रखने के लिए साइन इन करें",
    "auth.createAccount": "खाता बनाएं",
    "auth.signInSubtitle": "इस पेज को छोड़े बिना साइन इन करें",
    "auth.createSubtitle": "इस पेज से बाहर जाए बिना अपना खाता बनाएं",
    "auth.continueGoogle": "Google के साथ जारी रखें",
    "auth.continueFacebook": "Facebook के साथ जारी रखें",
    "auth.or": "या",
    "footer.resources": "संसाधन",
    "footer.quickLinks": "त्वरित लिंक",
    "footer.connect": "हमसे जुड़ें",
    "footer.noBookingFees": "कोई बुकिंग शुल्क नहीं",
    "footer.noBookingFeesDesc": "हमारे साथ बुकिंग करने पर हम 0% बुकिंग शुल्क या कोई छिपा हुआ शुल्क नहीं लेते।",
    "footer.bestPrice": "सर्वोत्तम मूल्य गारंटी",
    "footer.bestPriceDesc": "कहीं और उसी यात्रा के लिए बेहतर कीमत मिली? हमें कोट भेजें और हम उसकी बराबरी करेंगे!",
    "footer.happyCustomers": "1000+ संतुष्ट ग्राहक",
    "footer.happyCustomersDesc": "हमारी यात्रा सेवाओं का उपयोग करने वाले संतुष्ट ग्राहकों की हजारों सत्यापित समीक्षाएं।",
    "footer.rights": "सर्वाधिकार सुरक्षित",
    "footer.developedBy": "डिज़ाइन और विकसित:",
    "footer.chatWhatsApp": "व्हाट्सएप पर चैट करें",
  },
  GU: {
    "nav.hotels": "હોટેલ્સ",
    "nav.tours": "ટૂર્સ અને જોવાલાયક સ્થળો",
    "nav.packages": "હોલિડે પેકેજીસ",
    "nav.flights": "ફ્લાઇટ્સ",
    "nav.transfers": "એરપોર્ટ ટ્રાન્સફર",
    "nav.visas": "વિઝા સહાય",
    "nav.restaurants": "રેસ્ટોરન્ટ્સ",
    "nav.buildPackage": "કસ્ટમ પેકેજ",
    "nav.cruises": "ક્રૂઝ",
    "nav.carRental": "કાર રેન્ટલ",
    "nav.myBookings": "મારી બુકિંગ્સ",
    "nav.wishlist": "વિશલિસ્ટ",
    "nav.login": "લૉગિન",
    "nav.logout": "લૉગઆઉટ",
    "nav.member": "સભ્ય",
    "hero.tagline": "વધુ ફરો. ઓછી ચિંતા કરો.",
    "hero.accent": "વિશ્વાસ સાથે પ્રવાસ કરો",
    "hero.subtitle": "ગુજરાતી સ્વાદ અને જૈન ભોજનની ખાતરી સાથે શ્રેષ્ઠ હોલિડે પેકેજ અને હોટેલ બુકિંગ.",
    "action.search": "શોધો",
    "action.searchHotels": "હોટેલ્સ શોધો",
    "action.searchTours": "ટૂર્સ શોધો",
    "action.searchPackages": "હોલિડે શોધો",
    "action.searchFlights": "ફ્લાઇટ્સ શોધો",
    "action.searchTransfers": "ટ્રાન્સફર શોધો",
    "action.bookNow": "હમણાં બુક કરો",
    "action.confirmTickets": "ખાતરી કરો અને ટિકિટ મેળવો",
    "action.confirmReserve": "ખાતરી કરો અને બુક કરો",
    "action.cancel": "રદ કરો",
    "action.cancelBooking": "બુકિંગ રદ કરો",
    "action.returnBookings": "મારી બુકિંગ્સ પર પાછા જાઓ",
    "field.destination": "સ્થળ",
    "field.nationality": "રાષ્ટ્રીયતા",
    "field.dates": "તારીખો",
    "field.checkIn": "ચેક-ઇન",
    "field.checkOut": "ચેક-આઉટ",
    "field.guests": "મહેમાનો",
    "field.travelers": "મુસાફરો",
    "field.pickup": "પિક-અપ સ્થાન",
    "field.dropoff": "ડ્રોપ-ઓફ સ્થાન",
    "field.flightFrom": "ક્યાંથી",
    "field.flightTo": "ક્યાં સુધી",
    "perk.bestPrice": "શ્રેષ્ઠ કિંમતની ખાતરી",
    "perk.support": "૨૪/૭ સમર્પિત સહાય",
    "perk.jainFood": "૧૦૦% શુદ્ધ શાકાહારી અને જૈન ભોજન",
    "perk.instant": "ત્વરિત કન્ફર્મેશન વાઉચર",
    "perk.freeCancel": "મફત રદ્દીકરણ નીતિ",
    "status.confirmed": "કન્ફર્મ થયેલ",
    "status.cancelled": "રદ થયેલ",
    "status.tableReserved": "ટેબલ રિઝર્વ થયેલ",
    "status.applicationSubmitted": "અરજી સબમિટ થયેલ",
    "status.pendingPayment": "ચુકવણી બાકી",
    "label.from": "શરૂઆત",
    "label.inquire": "પૂછપરછ",
    "label.startsFrom": "શરૂઆતી ભાડું",
    "label.fare": "ભાડું",
    "label.priceOnRequest": "વિનંતી પર કિંમત",
    "label.govtServiceFee": "સરકારી અને સેવા ફી",
    "label.processing": "પ્રોસેસિંગ",
    "label.perNight": "પ્રતિ રાત્રિ",
    "label.person": "વ્યક્તિ",
    "label.perPerson": "પ્રતિ વ્યક્તિ",
    "label.day": "દિવસ",
    "label.vehicle": "વાહન",
    "label.seats": "સીટ",
    "label.luggage": "સામાન",
    "label.bags": "બેગ",
    "label.night": "રાત્રિ",
    "label.nights": "રાત્રિ",
    "label.dayCruise": "ડે ક્રૂઝ",
    "label.yearRound": "આખું વર્ષ ઉપલબ્ધ",
    "label.nextSailing": "આગામી સફર",
    "label.flightsFrom": "ફ્લાઇટ્સ અહીંથી:",
    "label.relatedSearches": "સંબંધિત શોધો",
    "label.more": "વધુ",
    "label.allRoutes": "બધા રૂટ્સ",
    "label.rooms": "રૂમ",
    "label.adults": "પુખ્ત",
    "label.children": "બાળકો",
    "label.selectDate": "તારીખ પસંદ કરો",
    "label.selectNationality": "રાષ્ટ્રીયતા પસંદ કરો",
    "label.occupancyUnits": "મહેમાનો અને રૂમ",
    "label.oneWay": "વન-વે",
    "label.roundTrip": "રાઉન્ડ ટ્રિપ",
    "label.done": "પૂર્ણ",
    "action.viewAll": "બધું જુઓ",
    "action.viewDetails": "વિગતો જુઓ",
    "action.viewSailing": "સેઇલિંગ જુઓ",
    "action.viewMenu": "મેનૂ જુઓ",
    "action.viewPackage": "પેકેજ જુઓ",
    "action.bookFlight": "ફ્લાઇટ બુક કરો",
    "action.bookTransfer": "ટ્રાન્સફર બુક કરો",
    "action.applyNow": "હમણાં અરજી કરો",
    "action.enquire": "પૂછપરછ કરો",
    "action.checkVisa": "વિઝા તપાસો",
    "action.findRestaurants": "રેસ્ટોરન્ટ શોધો",
    "action.searchCruises": "ક્રૂઝ શોધો",
    "action.buildPackage": "કસ્ટમ પેકેજ બનાવો",
    "action.searchExperiences": "અનુભવો શોધો",
    "field.whereGoing": "તમે ક્યાં જઈ રહ્યા છો?",
    "field.cityAirportLandmark": "શહેર, એરપોર્ટ અથવા સ્થળ",
    "field.guestsRooms": "મહેમાનો અને રૂમ",
    "field.passengers": "મુસાફરો",
    "field.searchDestPlaceholder": "શહેરો, સ્થળો અથવા ડે ટૂર શોધો...",
    "field.destExperience": "સ્થળ અથવા અનુભવ",
    "auth.signInTitle": "ચાલુ રાખવા માટે સાઇન ઇન કરો",
    "auth.createAccount": "એકાઉન્ટ બનાવો",
    "auth.signInSubtitle": "આ પેજ છોડ્યા વિના અહીં જ સાઇન ઇન કરો",
    "auth.createSubtitle": "આ પેજ છોડ્યા વિના તમારું એકાઉન્ટ બનાવો",
    "auth.continueGoogle": "Google સાથે ચાલુ રાખો",
    "auth.continueFacebook": "Facebook સાથે ચાલુ રાખો",
    "auth.or": "અથવા",
    "footer.resources": "સંસાધનો",
    "footer.quickLinks": "ઝડપી લિંક્સ",
    "footer.connect": "અમારી સાથે જોડાઓ",
    "footer.noBookingFees": "કોઈ બુકિંગ ફી નથી",
    "footer.noBookingFeesDesc": "અમારી સાથે બુકિંગ કરતી વખતે અમે 0% બુકિંગ ફી કે કોઈ છુપાયેલો ચાર્જ લેતા નથી.",
    "footer.bestPrice": "શ્રેષ્ઠ કિંમતની ખાતરી",
    "footer.bestPriceDesc": "શું તમને આ જ ટ્રિપ માટે બીજે ક્યાંય સસ્તી કિંમત મળી? અમને ક્વોટ મોકલો અને અમે મેચ કરીશું!",
    "footer.happyCustomers": "૧૦૦૦+ ખુશ ગ્રાહકો",
    "footer.happyCustomersDesc": "અમારી ટ્રાવેલ સેવાઓનો ઉપયોગ કરનાર ખુશ ગ્રાહકોની હજારો ચકાસાયેલ સમીક્ષાઓ.",
    "footer.rights": "સર્વાધિકાર સુરક્ષિત",
    "footer.developedBy": "ડિઝાઇન અને વિકાસ:",
    "footer.chatWhatsApp": "WhatsApp પર ચેટ કરો",
  },
  AR: {
    "nav.hotels": "الفنادق",
    "nav.tours": "الجولات والأنشطة",
    "nav.packages": "باقات العطلات",
    "nav.flights": "رحلات الطيران",
    "nav.transfers": "المواصلات",
    "nav.visas": "التأشيرات",
    "nav.restaurants": "المطاعم",
    "nav.buildPackage": "باقات مخصصة",
    "nav.cruises": "الرحلات البحرية",
    "nav.carRental": "تأجير السيارات",
    "nav.myBookings": "حجوزاتي",
    "nav.wishlist": "قائمة الرغبات",
    "nav.login": "تسجيل الدخول",
    "nav.logout": "تسجيل الخروج",
    "nav.member": "عضو",
    "hero.tagline": "استكشف أكثر. اقلق أقل.",
    "hero.accent": "سافر بكل ثقة وأمان",
    "hero.subtitle": "أفضل أسعار الفنادق، باقات عطلات فاخرة، وخدمة عملاء على مدار الساعة.",
    "action.search": "بحث",
    "action.searchHotels": "بحث الفنادق",
    "action.searchTours": "بحث الأنشطة",
    "action.searchPackages": "بحث العطلات",
    "action.searchFlights": "بحث الرحلات",
    "action.searchTransfers": "بحث المواصلات",
    "action.bookNow": "احجز الآن",
    "action.confirmTickets": "تأكيد واستلام التذاكر",
    "action.confirmReserve": "تأكيد الحجز",
    "action.cancel": "إلغاء",
    "action.cancelBooking": "إلغاء الحجز",
    "action.returnBookings": "العودة إلى حجوزاتي",
    "field.destination": "الوجهة",
    "field.nationality": "الجنسية",
    "field.dates": "التواريخ",
    "field.checkIn": "تسجيل الوصول",
    "field.checkOut": "تسجيل المغادرة",
    "field.guests": "الضيوف",
    "field.travelers": "المسافرون",
    "field.pickup": "مكان الاستلام",
    "field.dropoff": "مكان التوصيل",
    "field.flightFrom": "من",
    "field.flightTo": "إلى",
    "perk.bestPrice": "ضمان أفضل سعر",
    "perk.support": "دعم متواصل 24/7",
    "perk.jainFood": "وجبات نباتية وخاصة متوفرة",
    "perk.instant": "تأكيد فوري للحجز",
    "perk.freeCancel": "إلغاء مجاني",
    "status.confirmed": "مؤكد",
    "status.cancelled": "ملغى",
    "status.tableReserved": "طاولة محجوزة",
    "status.applicationSubmitted": "تم تقديم الطلب",
    "status.pendingPayment": "في انتظار الدفع",
    "label.from": "من",
    "label.inquire": "استفسار",
    "label.startsFrom": "يبدأ من",
    "label.fare": "السعر",
    "label.priceOnRequest": "السعر عند الطلب",
    "label.govtServiceFee": "الرسوم الحكومية والخدمة",
    "label.processing": "المعالجة",
    "label.perNight": "لليلة",
    "label.person": "شخص",
    "label.perPerson": "للشخص",
    "label.day": "يوم",
    "label.vehicle": "مركبة",
    "label.seats": "مقاعد",
    "label.luggage": "أمتعة",
    "label.bags": "حقائب",
    "label.night": "ليلة",
    "label.nights": "ليالٍ",
    "label.dayCruise": "رحلة نهارية",
    "label.yearRound": "طوال العام",
    "label.nextSailing": "الإبحار القادم",
    "label.flightsFrom": "رحلات من",
    "label.relatedSearches": "عمليات بحث ذات صلة",
    "label.more": "المزيد",
    "label.allRoutes": "جميع المسارات",
    "label.rooms": "الغرف",
    "label.adults": "البالغون",
    "label.children": "الأطفال",
    "label.selectDate": "اختر التاريخ",
    "label.selectNationality": "اختر الجنسية",
    "label.occupancyUnits": "الضيوف والغرف",
    "label.oneWay": "ذهاب فقط",
    "label.roundTrip": "ذهاب وعودة",
    "label.done": "تم",
    "action.viewAll": "عرض الكل",
    "action.viewDetails": "عرض التفاصيل",
    "action.viewSailing": "عرض الرحلة",
    "action.viewMenu": "عرض القائمة",
    "action.viewPackage": "عرض الباقة",
    "action.bookFlight": "احجز الرحلة",
    "action.bookTransfer": "احجز التوصيل",
    "action.applyNow": "قدّم الآن",
    "action.enquire": "استفسر",
    "action.checkVisa": "فحص التأشيرة",
    "action.findRestaurants": "ابحث عن مطاعم",
    "action.searchCruises": "بحث الرحلات البحرية",
    "action.buildPackage": "صمّم باقتك",
    "action.searchExperiences": "بحث التجارب",
    "field.whereGoing": "إلى أين تذهب؟",
    "field.cityAirportLandmark": "المدينة أو المطار أو المعلم",
    "field.guestsRooms": "الضيوف والغرف",
    "field.passengers": "الركاب",
    "field.searchDestPlaceholder": "ابحث عن المدن أو المعالم أو الجولات...",
    "field.destExperience": "الوجهة أو التجربة",
    "auth.signInTitle": "سجّل الدخول للمتابعة",
    "auth.createAccount": "إنشاء حساب",
    "auth.signInSubtitle": "سجّل الدخول هنا دون مغادرة الصفحة",
    "auth.createSubtitle": "أنشئ حسابك دون مغادرة هذه الصفحة",
    "auth.continueGoogle": "المتابعة عبر Google",
    "auth.continueFacebook": "المتابعة عبر Facebook",
    "auth.or": "أو",
    "footer.resources": "الموارد",
    "footer.quickLinks": "روابط سريعة",
    "footer.connect": "تواصل معنا",
    "footer.noBookingFees": "بدون رسوم حجز",
    "footer.noBookingFeesDesc": "نحن لا نفرض أي رسوم حجز (0%) أو تكاليف خفية عند إتمام حجزك معنا.",
    "footer.bestPrice": "ضمان أفضل سعر",
    "footer.bestPriceDesc": "هل وجدت سعراً أفضل لنفس الرحلة في مكان آخر؟ أرسل لنا العرض وسنطابقه فوراً!",
    "footer.happyCustomers": "+1000 عميل سعيد",
    "footer.happyCustomersDesc": "آلاف التقييمات الموثقة من العملاء السعداء بخدمات السفر لدينا.",
    "footer.rights": "جميع الحقوق محفوظة",
    "footer.developedBy": "تصميم وتطوير:",
    "footer.chatWhatsApp": "تحدث معنا",
  },
};

export function translateDynamicText(lang: LanguageCode, text?: string | null): string {
  if (!text) return "";
  if (lang === "EN") return text;
  const normalized = text.trim();
  const dict = DICTIONARY[lang] || DICTIONARY.EN;
  const exactMap: Record<string, string> = {
    Hotels: dict["nav.hotels"],
    Hotel: dict["nav.hotels"],
    Tour: dict["nav.tours"],
    Tours: dict["nav.tours"],
    "Tours & Attractions": dict["nav.tours"],
    "Attractions & Tours": dict["nav.tours"],
    Package: dict["nav.packages"],
    Packages: dict["nav.packages"],
    "Holiday Packages": dict["nav.packages"],
    Holidays: dict["nav.packages"],
    Flight: dict["nav.flights"],
    Flights: dict["nav.flights"],
    Transfer: dict["nav.transfers"],
    Transfers: dict["nav.transfers"],
    "Airport Transfers": dict["nav.transfers"],
    Visa: dict["nav.visas"],
    Visas: dict["nav.visas"],
    Restaurant: dict["nav.restaurants"],
    Restaurants: dict["nav.restaurants"],
    BuildPackage: dict["nav.buildPackage"],
    "Build Custom Package": dict["action.buildPackage"],
    Cruises: dict["nav.cruises"],
    Cruise: dict["nav.cruises"],
    "Car Rental": dict["nav.carRental"],
    Destinations: dict["field.destination"],
    Destination: dict["field.destination"],
    "Destination or Experience": dict["field.destExperience"],
    "Where are you going?": dict["field.whereGoing"],
    "Search cities, attractions, or day tours...": dict["field.searchDestPlaceholder"],
    Nationality: dict["field.nationality"],
    Dates: dict["field.dates"],
    "Check-in / Out": dict["field.dates"],
    "Guests & Rooms": dict["field.guestsRooms"],
    Guests: dict["field.guests"],
    Passengers: dict["field.passengers"],
    Travelers: dict["field.travelers"],
    "Pick-up Location": dict["field.pickup"],
    "Drop-off Location": dict["field.dropoff"],
    From: dict["field.flightFrom"],
    To: dict["field.flightTo"],
    Search: dict["action.search"],
    "Search Hotels": dict["action.searchHotels"],
    "Search Attractions": dict["action.searchTours"],
    "Search Holidays": dict["action.searchPackages"],
    "Search Flights": dict["action.searchFlights"],
    "Search Transfers": dict["action.searchTransfers"],
    "Check Visa": dict["action.checkVisa"],
    "Find Restaurants": dict["action.findRestaurants"],
    "Search Cruises": dict["action.searchCruises"],
    "Explore more. Worry less.": dict["hero.tagline"],
    "Travel With Confidence": dict["hero.accent"],
    "View All": dict["action.viewAll"],
    "Related Searches": dict["label.relatedSearches"],
    "All Routes": dict["label.allRoutes"],
  };
  return exactMap[normalized] || text;
}

interface LocalizationContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountOrString: number | string, sourceCurrencyOrTarget?: string, customTarget?: CurrencyCode) => string;
  convertPrice: (amount: number, sourceCurrencyOrTarget?: string, customTarget?: CurrencyCode) => number;
  language: LanguageCode;
  languageConfig: LanguageConfig;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
  translateText: (text?: string | null) => string;
}

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

export function LocalizationProvider({ children }: { children: ReactNode }) {
  const { brandKey } = useAppConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const [currency, setCurrencyState] = useState<CurrencyCode>(() =>
    isTechnoheaven ? "USD" : "INR"
  );
  const [language, setLanguageState] = useState<LanguageCode>("EN");
  const [mounted, setMounted] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const savedCur = (window.localStorage.getItem("app_currency") || "").toUpperCase() as CurrencyCode;
      if (savedCur && CURRENCIES[savedCur]) {
        setCurrencyState(savedCur);
      } else if (isTechnoheaven) {
        setCurrencyState("USD");
      }

      const savedLang = (
        window.localStorage.getItem("app_lang") ||
        window.localStorage.getItem("theme_lang") ||
        ""
      ).toUpperCase() as LanguageCode;
      if (savedLang && LANGUAGES[savedLang]) {
        setLanguageState(savedLang);
      }
    }
  }, [isTechnoheaven]);

  // Keep <html lang="..." dir="..."> synchronized dynamically with selected language
  useEffect(() => {
    if (typeof document !== "undefined") {
      const cfg = LANGUAGES[language] || LANGUAGES.EN;
      document.documentElement.lang = cfg.code.toLowerCase();
      document.documentElement.dir = cfg.direction;
    }
  }, [language]);

  // Listen to external broadcast events
  useEffect(() => {
    const handleCurChange = (e: Event) => {
      const ce = e as CustomEvent<{ currency: CurrencyCode }>;
      if (ce.detail?.currency && CURRENCIES[ce.detail.currency]) {
        setCurrencyState(ce.detail.currency);
      }
    };
    const handleLangChange = (e: Event) => {
      const ce = e as CustomEvent<{ language: LanguageCode }>;
      if (ce.detail?.language && LANGUAGES[ce.detail.language]) {
        setLanguageState(ce.detail.language);
      }
    };

    window.addEventListener("app_currency_change", handleCurChange);
    window.addEventListener("app_lang_change", handleLangChange);
    return () => {
      window.removeEventListener("app_currency_change", handleCurChange);
      window.removeEventListener("app_lang_change", handleLangChange);
    };
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (!CURRENCIES[code]) return;
    setCurrencyState(code);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("app_currency", code);
      window.dispatchEvent(new CustomEvent("app_currency_change", { detail: { currency: code } }));
    }
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    if (!LANGUAGES[code]) return;
    setLanguageState(code);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("app_lang", code);
      window.localStorage.setItem("theme_lang", code);
      window.dispatchEvent(new CustomEvent("app_lang_change", { detail: { language: code } }));
    }
  }, []);

  // Demo exchange rates pegged to INR (Source: demo rates from GET /api/currency/rates)
  const [ratesFromInr, setRatesFromInr] = useState<Record<string, number>>({
    INR: 1.0,
    AED: 0.044,
    USD: 0.012,
    EUR: 0.011,
    GBP: 0.0095,
    SGD: 0.016,
    THB: 0.42,
    MYR: 0.055,
    VND: 300.0,
    EGP: 0.58,
  });

  // Fetch exchange rates from backend GET /api/currency/rates
  useEffect(() => {
    fetch("/api/currency/rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const merged: Record<string, number> = {};
        if (data?.rates && typeof data.rates === "object") {
          for (const [cur, val] of Object.entries(data.rates)) {
            if (typeof val === "number" && val > 0) {
              merged[cur.toUpperCase()] = val;
            }
          }
        }
        // Prefer inverse rate from high-precision X->INR entries when INR->X was DB-rounded to 2 decimals
        if (Array.isArray(data?.items)) {
          for (const item of data.items as Array<{ fromCurrency?: string; toCurrency?: string; rate?: number }>) {
            const from = (item.fromCurrency || "").toUpperCase();
            const to = (item.toCurrency || "").toUpperCase();
            const rate = Number(item.rate);
            if (to === "INR" && from && from !== "INR" && rate > 1) {
              merged[from] = 1 / rate;
            }
          }
        }
        if (Object.keys(merged).length > 0) {
          setRatesFromInr((prev) => ({ ...prev, ...merged }));
        }
      })
      .catch(() => {
        // Fallback to initial demo rates
      });
  }, []);

  const convertPrice = useCallback(
    (
      amount: number,
      sourceCurrencyOrTarget?: string,
      customTarget?: CurrencyCode
    ): number => {
      // If 3rd arg provided: convert from sourceCurrency to customTarget
      // If 2nd arg provided: treat as sourceCurrency (e.g. item.currency), convert to current user display currency
      // If no 2nd arg: treat amount as base (INR or USD depending on brand), convert to current user display currency
      let fromCur = "INR";
      let toCur = currency;

      if (customTarget) {
        fromCur = (sourceCurrencyOrTarget || "INR").toUpperCase();
        toCur = customTarget;
      } else if (sourceCurrencyOrTarget && sourceCurrencyOrTarget in CURRENCIES) {
        fromCur = sourceCurrencyOrTarget.toUpperCase();
        toCur = currency;
      } else if (sourceCurrencyOrTarget && ratesFromInr[sourceCurrencyOrTarget.toUpperCase()]) {
        fromCur = sourceCurrencyOrTarget.toUpperCase();
        toCur = currency;
      } else {
        fromCur = isTechnoheaven ? "USD" : "INR";
        toCur = currency;
      }

      if (fromCur === toCur) return Math.round(amount);

      const fromRate = ratesFromInr[fromCur] ?? (CURRENCIES[fromCur as CurrencyCode]?.rateFromINR || 1.0);
      const toRate = ratesFromInr[toCur] ?? (CURRENCIES[toCur]?.rateFromINR || 1.0);

      const inrAmount = amount / fromRate;
      const converted = inrAmount * toRate;
      return Math.round(converted);
    },
    [currency, isTechnoheaven, ratesFromInr]
  );

  const formatPrice = useCallback(
    (
      amountOrString: number | string,
      sourceCurrencyOrTarget?: string,
      customTarget?: CurrencyCode
    ): string => {
      const targetCur = customTarget || currency;
      const config = CURRENCIES[targetCur] || CURRENCIES.INR;

      if (typeof amountOrString === "number") {
        const converted = convertPrice(amountOrString, sourceCurrencyOrTarget, targetCur);
        return `${config.symbol}${converted.toLocaleString(targetCur === "INR" ? "en-IN" : "en-US")}`;
      }

      if (!amountOrString) return `${config.symbol}0`;

      const str = String(amountOrString).trim();

      // Check if string contains a price suffix (e.g. " / night", " / person", " / day")
      let suffix = "";
      const lower = str.toLowerCase();
      if (lower.includes("/ night") || lower.includes("per night")) suffix = " / night";
      else if (lower.includes("/ person") || lower.includes("per person")) suffix = " / person";
      else if (lower.includes("/ day") || lower.includes("per day")) suffix = " / day";

      // Extract numeric digits
      const digitsOnly = str.replace(/[^\d.]/g, "");
      const num = parseFloat(digitsOnly);
      if (isNaN(num)) return str;

      const converted = convertPrice(num, sourceCurrencyOrTarget, targetCur);
      return `${config.symbol}${converted.toLocaleString(targetCur === "INR" ? "en-IN" : "en-US")}${suffix}`;
    },
    [currency, convertPrice]
  );

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const dict = DICTIONARY[language] || DICTIONARY.EN;
      return dict[key] || DICTIONARY.EN[key] || fallback || key;
    },
    [language]
  );

  const translateText = useCallback(
    (text?: string | null): string => translateDynamicText(language, text),
    [language]
  );

  const value = useMemo(
    () => ({
      currency,
      currencyConfig: CURRENCIES[currency] || CURRENCIES.INR,
      setCurrency,
      formatPrice,
      convertPrice,
      language,
      languageConfig: LANGUAGES[language] || LANGUAGES.EN,
      setLanguage,
      t,
      translateText,
    }),
    [currency, setCurrency, formatPrice, convertPrice, language, setLanguage, t, translateText]
  );

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization() {
  const ctx = useContext(LocalizationContext);
  if (!ctx) {
    // Graceful fallback if invoked outside provider
    return {
      currency: "INR" as CurrencyCode,
      currencyConfig: CURRENCIES.INR,
      setCurrency: () => {},
      formatPrice: (val: number | string) => {
        const num = typeof val === "number" ? val : parseFloat(String(val).replace(/[^\d.]/g, "") || "0");
        return `₹${(num || 0).toLocaleString("en-IN")}`;
      },
      convertPrice: (val: number) => val,
      language: "EN" as LanguageCode,
      languageConfig: LANGUAGES.EN,
      setLanguage: () => {},
      t: (key: string, fallback?: string) => fallback || key,
      translateText: (text?: string | null) => text || "",
    };
  }
  return ctx;
}

