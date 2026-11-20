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
    "hero.subtitle": "सर्वश्रेष्ठ होटल दरें, हॉलिडे पैकेज, त्वरित वीज़ा सहायता और 24/7 समर्पित गुजराती सहायता।",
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
  },
};

interface LocalizationContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountOrString: number | string, customCurrency?: CurrencyCode) => string;
  convertPrice: (amountInINR: number, customCurrency?: CurrencyCode) => number;
  language: LanguageCode;
  languageConfig: LanguageConfig;
  setLanguage: (code: LanguageCode) => void;
  t: (key: string, fallback?: string) => string;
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
        if (data?.rates && typeof data.rates === "object") {
          setRatesFromInr((prev) => ({ ...prev, ...data.rates }));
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
        return `${config.symbol}${converted.toLocaleString()}`;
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
      return `${config.symbol}${converted.toLocaleString()}${suffix}`;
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
    }),
    [currency, setCurrency, formatPrice, convertPrice, language, setLanguage, t]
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
        return `₹${(num || 0).toLocaleString()}`;
      },
      convertPrice: (val: number) => val,
      language: "EN" as LanguageCode,
      languageConfig: LANGUAGES.EN,
      setLanguage: () => {},
      t: (key: string, fallback?: string) => fallback || key,
    };
  }
  return ctx;
}

