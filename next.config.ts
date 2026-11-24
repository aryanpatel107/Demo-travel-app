import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_HOSTNAME:
      process.env.NEXT_PUBLIC_HOSTNAME ||
      process.env.HOSTNAME ||
      "www.gujjutours.com",
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.cloudfront.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.technoheaven.com",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/en/tours",
        destination: "/tours",
      },
      {
        source: "/en/hotels",
        destination: "/hotels",
      },
      {
        source: "/en/transfers",
        destination: "/transfers",
      },
      {
        source: "/en/carRental",
        destination: "/?module=CARRENTAL",
      },
      {
        source: "/en/flights",
        destination: "/flights",
      },
      {
        source: "/en/holidays",
        destination: "/packages",
      },
      {
        source: "/en/packages",
        destination: "/packages",
      },
      {
        source: "/carRental",
        destination: "/?module=CARRENTAL",
      },
      {
        source: "/holidays",
        destination: "/packages",
      },
      {
        source: "/api/countries",
        destination: "http://localhost:5019/api/countries",
      },
      {
        source: "/api/locations/:path*",
        destination: "http://localhost:5019/api/locations/:path*",
      },
      {
        source: "/api/hotels/:path*",
        destination: "http://localhost:5019/api/hotels/:path*",
      },
      {
        source: "/api/flights/:path*",
        destination: "http://localhost:5019/api/flights/:path*",
      },
      {
        source: "/api/packages/:path*",
        destination: "http://localhost:5019/api/packages/:path*",
      },
      {
        source: "/api/tours/:path*",
        destination: "http://localhost:5019/api/tours/:path*",
      },
      {
        source: "/api/transfers",
        destination: "http://localhost:5019/api/transfers",
      },
      {
        source: "/api/transfers/:path*",
        destination: "http://localhost:5019/api/transfers/:path*",
      },
      {
        source: "/api/link-groups/:path*",
        destination: "http://localhost:5019/api/link-groups/:path*",
      },
      {
        source: "/api/link-groups",
        destination: "http://localhost:5019/api/link-groups",
      },
      {
        source: "/api/visas/:path*",
        destination: "http://localhost:5019/api/visas/:path*",
      },
      {
        source: "/api/restaurants",
        destination: "http://localhost:5019/api/restaurants",
      },
      {
        source: "/api/restaurants/:path*",
        destination: "http://localhost:5019/api/restaurants/:path*",
      },
      {
        source: "/api/cruises",
        destination: "http://localhost:5019/api/cruises",
      },
      {
        source: "/api/cruises/:path*",
        destination: "http://localhost:5019/api/cruises/:path*",
      },
      {
        source: "/api/currency/:path*",
        destination: "http://localhost:5019/api/currency/:path*",
      },
      {
        source: "/api/feature-cards/:path*",
        destination: "http://localhost:5019/api/feature-cards/:path*",
      },
      {
        source: "/api/feature-cards",
        destination: "http://localhost:5019/api/feature-cards",
      },
      {
        source: "/api/banners/:path*",
        destination: "http://localhost:5019/api/banners/:path*",
      },
      {
        source: "/api/banners",
        destination: "http://localhost:5019/api/banners",
      },
      {
        source: "/api/module-home/:module",
        destination: "http://localhost:5019/api/module-home/:module",
      },
    ];
  },
};

export default nextConfig;
