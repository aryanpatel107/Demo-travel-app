import { BrandConfig } from "./types";

export const travelproConfig: BrandConfig = {
  name: "Tripgoasia",
  logo: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/iconId/388648ed-fca5-4b63-95c8-9d3386ad8e4c_logo.svg",
  visualStyle: "professional",

  colors: {
    primary: "#FF932C",
    secondary: "#3542bd",
    background: "#F8FAFC",
    surface: "#FFFFFF",
    text: "#171717",
    mutedText: "#525252",
    accent: "#3542bd",
  },

  navigation: [
    { href: "/tours", label: "Attractions" },
    { href: "/car-rental", label: "Car Rental" },
    { href: "/transfers", label: "Airport Transfer" },
    { href: "/hotels", label: "Hotels" },
    { href: "/packages", label: "Holidays" },
  ],

  hero: {
    badge: "Trusted Malaysia & Asian Travel Agency",
    title: "Discover Langkawi, Malaysia & Beyond.",
    subtitle: "Book verified car rentals, airport transfers, hotels, attractions, and curated packages.",
    primaryCtaLabel: "Attractions",
    secondaryCtaLabel: "Car Rental",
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
    cta: "Plan Your Next Journey With TripGoAsia",
    tripPlanner: "Select Your Service",
    travelStories: "Traveler Stories",
    specialOffers: "Exclusive Travel Deals",
    recommended: "Trending in Langkawi & Malaysia",
  },

  splash: {
    title: "Tripgoasia",
    subtitle: "Your Trusted Travel Partner Across Asia",
    logo: "https://d21bqxhdty55n7.cloudfront.net/uploads/fd63c771-6a91-924c-ae5c-3a1fa5fca46b/WebsiteMaster/iconId/388648ed-fca5-4b63-95c8-9d3386ad8e4c_logo.svg",
    backgroundColor: "#ffffff",
    accentColor: "#FF932C",
    animation: "slide",
  },

  metadata: {
    title: "TripgoAsia | Car Rental, Airport Transfers, Tours, Hotels & Holidays in Malaysia",
    description: "TripgoAsia is a trusted travel agency in Malaysia offering car rental, airport transfers, holiday packages, tours, hotels, attractions, and travel services.",
  },

  contact: {
    email: "support@tripgoasia.com",
    phone: "+6017 496 9786",
  },

  font: {
    family: "GT Eesti Pro Display",
  },

  websiteModules: ["TOUR", "CARRENTAL", "TRANSFER", "HOTEL", "PACKAGE"],
  recommendations: ["TOUR", "CARRENTAL", "TRANSFER", "HOTEL", "PACKAGE"],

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
