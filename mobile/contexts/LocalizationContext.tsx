import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useBrandConfig } from "@/contexts/BrandConfigContext";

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

const DICTIONARY: Record<LanguageCode, Record<string, string>> = {
  EN: {
    "nav.hotels": "Hotels",
    "nav.tours": "Attractions & Tours",
    "nav.packages": "Holiday Packages",
    "nav.flights": "Flights",
    "nav.transfers": "Airport Transfers",
    "nav.visas": "Visas",
    "nav.restaurants": "Restaurants",
    "nav.myBookings": "My Bookings",
    "nav.wishlist": "Wishlist",
    "nav.login": "Login",
    "nav.logout": "Logout",
    "action.search": "Search",
    "action.bookNow": "Book Now",
  },
  HI: {
    "nav.hotels": "होटल",
    "nav.tours": "टूर एवं आकर्षण",
    "nav.packages": "हॉलिडे पैकेज",
    "nav.flights": "उड़ानें",
    "nav.transfers": "एयरपोर्ट ट्रांसफर",
    "nav.visas": "वीज़ा सेवाएं",
    "nav.restaurants": "रेस्टोरेंट",
    "nav.myBookings": "मेरी बुकिंग",
    "nav.wishlist": "इच्छा सूची",
    "nav.login": "लॉग इन",
    "nav.logout": "लॉग आउट",
    "action.search": "खोजें",
    "action.bookNow": "अभी बुक करें",
  },
  GU: {
    "nav.hotels": "હોટેલ્સ",
    "nav.tours": "પ્રવાસ અને આકર્ષણો",
    "nav.packages": "હોલિડે પેકેજો",
    "nav.flights": "ફ્લાઇટ્સ",
    "nav.transfers": "એરપોર્ટ ટ્રાન્સફર",
    "nav.visas": "વિઝા સહાય",
    "nav.restaurants": "રેસ્ટોરન્ટ્સ",
    "nav.myBookings": "મારી બુકિંગ્સ",
    "nav.wishlist": "વિશલિસ્ટ",
    "nav.login": "લૉગિન",
    "nav.logout": "લૉગ આઉટ",
    "action.search": "શોધો",
    "action.bookNow": "હમણાં બુક કરો",
  },
  AR: {
    "nav.hotels": "فنادق",
    "nav.tours": "جولات سياحية",
    "nav.packages": "باقات العطلات",
    "nav.flights": "رحلات طيران",
    "nav.transfers": "خدمات النقل",
    "nav.visas": "تأشيرات",
    "nav.restaurants": "مطاعم",
    "nav.myBookings": "حجوزاتي",
    "nav.wishlist": "قائمة الرغبات",
    "nav.login": "تسجيل الدخول",
    "nav.logout": "تسجيل الخروج",
    "action.search": "بحث",
    "action.bookNow": "احجز الآن",
  },
};

const STORAGE_KEY_CURRENCY = "app_pref_currency";
const STORAGE_KEY_LANG = "app_pref_lang";

interface LocalizationContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  setCurrency: (c: CurrencyCode) => void;
  language: LanguageCode;
  languageConfig: LanguageConfig;
  setLanguage: (l: LanguageCode) => void;
  formatPrice: (amountInINR: number | string | null | undefined, originalCurrency?: string) => string;
  convertPrice: (amountInINR: number | string | null | undefined, originalCurrency?: string) => number;
  t: (key: string, fallback?: string) => string;
}

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

export function LocalizationProvider({ children }: { children: ReactNode }) {
  const { brandKey } = useBrandConfig();
  const isTechnoheaven = brandKey === "mytravel";
  const [currency, setCurrencyState] = useState<CurrencyCode>(() =>
    isTechnoheaven ? "USD" : "INR"
  );
  const [language, setLanguageState] = useState<LanguageCode>("EN");

  useEffect(() => {
    (async () => {
      try {
        const savedCurr = await AsyncStorage.getItem(STORAGE_KEY_CURRENCY);
        if (savedCurr && savedCurr in CURRENCIES) {
          setCurrencyState(savedCurr as CurrencyCode);
        } else if (isTechnoheaven) {
          setCurrencyState("USD");
        }
        const savedLang = await AsyncStorage.getItem(STORAGE_KEY_LANG);
        if (savedLang && savedLang in LANGUAGES) {
          setLanguageState(savedLang as LanguageCode);
        }
      } catch {}
    })();
  }, [isTechnoheaven]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (code in CURRENCIES) {
      setCurrencyState(code);
      AsyncStorage.setItem(STORAGE_KEY_CURRENCY, code).catch(() => {});
    }
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    if (code in LANGUAGES) {
      setLanguageState(code);
      AsyncStorage.setItem(STORAGE_KEY_LANG, code).catch(() => {});
    }
  }, []);

  const currencyConfig = useMemo(() => CURRENCIES[currency], [currency]);
  const languageConfig = useMemo(() => LANGUAGES[language], [language]);

  const convertPrice = useCallback(
    (amountInINR: number | string | null | undefined, originalCurrency: string = "INR"): number => {
      if (amountInINR === null || amountInINR === undefined || amountInINR === "") return 0;
      const rawNum = typeof amountInINR === "number" ? amountInINR : parseFloat(String(amountInINR).replace(/[^0-9.-]+/g, ""));
      if (isNaN(rawNum)) return 0;

      let inINR = rawNum;
      const normOrig = originalCurrency.trim().toUpperCase();
      if (normOrig !== "INR" && CURRENCIES[normOrig as CurrencyCode]) {
        inINR = rawNum / CURRENCIES[normOrig as CurrencyCode].rateFromINR;
      }

      return inINR * currencyConfig.rateFromINR;
    },
    [currencyConfig]
  );

  const formatPrice = useCallback(
    (amountInINR: number | string | null | undefined, originalCurrency: string = "INR"): string => {
      const converted = convertPrice(amountInINR, originalCurrency);
      const rounded = currency === "INR" ? Math.round(converted) : Math.round(converted * 100) / 100;

      const formattedNum = rounded.toLocaleString(undefined, {
        minimumFractionDigits: currency === "INR" ? 0 : 2,
        maximumFractionDigits: currency === "INR" ? 0 : 2,
      });

      if (currency === "AED") {
        return `AED ${formattedNum}`;
      }
      return `${currencyConfig.symbol}${formattedNum}`;
    },
    [convertPrice, currency, currencyConfig]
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
      currencyConfig,
      setCurrency,
      language,
      languageConfig,
      setLanguage,
      formatPrice,
      convertPrice,
      t,
    }),
    [currency, currencyConfig, setCurrency, language, languageConfig, setLanguage, formatPrice, convertPrice, t]
  );

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization(): LocalizationContextValue {
  const ctx = useContext(LocalizationContext);
  if (!ctx) {
    return {
      currency: "INR",
      currencyConfig: CURRENCIES.INR,
      setCurrency: () => {},
      language: "EN",
      languageConfig: LANGUAGES.EN,
      setLanguage: () => {},
      formatPrice: (amt) => `₹${Number(amt || 0).toLocaleString()}`,
      convertPrice: (amt) => Number(amt || 0),
      t: (k, fb) => fb || k,
    };
  }
  return ctx;
}

