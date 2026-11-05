import { BrandConfig } from "./types";

export const travelproConfig: BrandConfig = {
  name: "Tripgoasia",
  logo: "/tripgoasia-logo.svg",
  visualStyle: "professional",

  colors: {
    primary: "#FF932C",
    secondary: "#3542bd",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#171717",
    mutedText: "#525252",
    accent: "#3542bd",
    primaryHover: "#CC6C15",
    primaryLight: "#fef8f4",
    secondaryLight: "#e6e7f7",
  },

  navigation: [
    { href: "/tours", label: "Attractions" },
    { href: "/hotels", label: "Hotels" },
    { href: "/transfers", label: "Airport Transfer" },
    { href: "/packages", label: "Holidays" },
    { href: "/car-rental", label: "Car Rental" },
  ],

  hero: {
    badge: "Trusted Malaysia & Asian Travel Agency",
    title: "Discover Langkawi, Malaysia & Beyond.",
    subtitle: "Book verified car rentals, smooth airport transfers, luxury hotels, authentic attractions, and curated holiday packages.",
    primaryCtaLabel: "Explore Attractions",
    secondaryCtaLabel: "Find Car Rental",
    primaryCtaHref: "/tours",
    secondaryCtaHref: "/car-rental",
  },

  features: {
    showStats: true,
    showBenefits: true,
    showDestinations: true,
    showTestimonials: true,
    showCTA: true,
    showTripPlanner: true,
    showTravelStories: false,
    showSpecialOffers: true,
    showWhySection: true,
  },

  sectionTitles: {
    featured: "Top Attractions & Experiences",
    benefits: "Why Choose TripGoAsia",
    testimonials: "What Travelers Say About TripGoAsia",
    cta: "Plan Your Unforgettable Asian Journey Today",
    tripPlanner: "Select Your Service",
    travelStories: "Traveler Stories",
    specialOffers: "Exclusive Travel Deals",
    recommended: "Trending in Langkawi & Malaysia",
  },

  splash: {
    title: "Tripgoasia",
    subtitle: "Your Trusted Travel Partner Across Asia",
    logo: "/tripgoasia-logo.svg",
    backgroundColor: "#ffffff",
    accentColor: "#FF932C",
    animation: "slide",
  },

  metadata: {
    title: "TripgoAsia | Car Rental, Airport Transfers, Tours, Hotels & Holidays in Malaysia",
    description: "TripgoAsia is a trusted travel agency in Malaysia offering car rental, airport transfers, holiday packages, tours, hotels, attractions, and travel services across Langkawi, Kuala Lumpur, and Malaysia.",
  },

  contact: {
    email: "support@tripgoasia.com",
    phone: "+6017 496 9786",
  },

  font: {
    family: "GT Eesti Pro Display",
    files: [
      {
        url: "https://d21bqxhdty55n7.cloudfront.net/uploads/FontFamily/GT-Eesti-Pro-Display-Bold.woff2",
        weight: 700,
      },
      {
        url: "https://d21bqxhdty55n7.cloudfront.net/uploads/FontFamily/GT-Eesti-Pro-Display-Medium.woff2",
        weight: 500,
      },
      {
        url: "https://d21bqxhdty55n7.cloudfront.net/uploads/FontFamily/GT-Eesti-Pro-Display-Regular.woff2",
        weight: 400,
      },
      {
        url: "https://d21bqxhdty55n7.cloudfront.net/uploads/FontFamily/GT-Eesti-Pro-Display-Light.woff2",
        weight: 300,
      },
    ],
  },

  websiteModules: [
    {
      serviceTypeId: 1,
      serviceName: "Attractions",
      serviceCode: "TOUR",
      serviceIcon: "/icons/tripgo/activities-icon.webp",
      displayOrder: 0,
      href: "/tours",
    },
    {
      serviceTypeId: 4,
      serviceName: "Hotels",
      serviceCode: "HOTEL",
      serviceIcon: "/icons/tripgo/hotel-icon.webp",
      displayOrder: 1,
      href: "/hotels",
    },
    {
      serviceTypeId: 3,
      serviceName: "Airport Transfer",
      serviceCode: "TRANSFER",
      serviceIcon: "/icons/tripgo/transfer-icon.webp",
      displayOrder: 2,
      href: "/transfers",
    },
    {
      serviceTypeId: 2,
      serviceName: "Holidays",
      serviceCode: "PACKAGE",
      serviceIcon: "/icons/tripgo/holidays-icon.webp",
      displayOrder: 3,
      href: "/packages",
    },
    {
      serviceTypeId: 5,
      serviceName: "Car Rental",
      serviceCode: "CARRENTAL",
      serviceIcon: "/icons/tripgo/car-rental-icon.webp",
      displayOrder: 4,
      href: "/car-rental",
    },
  ],

  recommendations: ["TOUR", "HOTEL", "TRANSFER", "PACKAGE", "CARRENTAL"],

  websiteCurrency: [
    { id: 1, name: "American Dollar", code: "USD", symbol: "$" },
    { id: 2, name: "Malaysian Ringgit Rates", code: "MYR", symbol: "RM" },
    { id: 3, name: "Indian Rupee", code: "INR", symbol: "₹" },
    { id: 8, name: "Euro", code: "EUR", symbol: "€" },
    { id: 9, name: "UK Pounds Sterling", code: "GBP", symbol: "£" },
  ],

  socialMediaConfig: [
    { key: "facebook", value: "https://www.facebook.com/tripgoasia/" },
    { key: "instagram", value: "https://www.instagram.com/tripgoasia" },
    { key: "tiktok", value: "https://www.tiktok.com/@tripgo.asia" },
    { key: "twitter", value: "https://x.com/tripgoasia" },
  ],

  geo: {
    country: "MY",
    city: "Langkawi",
    ip: null,
  },

  copyright: `© ${new Date().getFullYear()} Tripgoasia. All rights reserved.`,
};
