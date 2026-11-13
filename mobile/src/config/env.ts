/**
 * Centralized environment configuration for Mobile Expo App.
 * Strict Rule: All EXPO_PUBLIC_* variables are read ONLY in this file.
 */

export interface MobileEnv {
  API_URL: string;
  DEFAULT_HOSTNAME: string;
  DEFAULT_BRAND: string;
  API_BASE_URL?: string;
  HOSTNAME?: string;
  WEBSITE_ID?: string;
  NODE_ENV: string;
}

const rawHost = (
  process.env.EXPO_PUBLIC_HOSTNAME ||
  process.env.EXPO_PUBLIC_DEFAULT_HOSTNAME ||
  process.env.HOSTNAME ||
  ""
).toLowerCase().trim();

const derivedDefaultBrand =
  rawHost.includes("tripgo") || rawHost.includes("travelpro")
    ? "travelpro"
    : rawHost.includes("techno") || rawHost.includes("stagingb2b") || rawHost.includes("mytravel")
    ? "mytravel"
    : "wanderly";

const derivedDefaultHostname =
  rawHost.includes("tripgo") || rawHost.includes("travelpro")
    ? "www.tripgoasia.com"
    : rawHost.includes("techno") || rawHost.includes("stagingb2b") || rawHost.includes("mytravel")
    ? "stagingb2b.technoheaven.com"
    : "www.gujjutours.com";

export const ENV: MobileEnv = {
  API_URL:
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_BACKEND_URL ||
    "http://localhost:5019",
  DEFAULT_HOSTNAME:
    process.env.EXPO_PUBLIC_DEFAULT_HOSTNAME ||
    process.env.EXPO_PUBLIC_HOSTNAME ||
    derivedDefaultHostname,
  DEFAULT_BRAND:
    process.env.EXPO_PUBLIC_BRAND ||
    process.env.EXPO_PUBLIC_SITE_ID ||
    derivedDefaultBrand,
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL,
  HOSTNAME: process.env.EXPO_PUBLIC_HOSTNAME || derivedDefaultHostname,
  WEBSITE_ID: process.env.EXPO_PUBLIC_WEBSITE_ID,
  NODE_ENV: process.env.NODE_ENV || "development",
};

export default ENV;

