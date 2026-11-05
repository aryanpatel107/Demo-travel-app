import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_HOSTNAME:
      process.env.NEXT_PUBLIC_HOSTNAME ||
      process.env.HOSTNAME ||
      "www.gujjutours.com",
  },
  images: {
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
        destination: "/?module=TOUR",
      },
      {
        source: "/en/hotels",
        destination: "/?module=HOTEL",
      },
      {
        source: "/en/transfers",
        destination: "/?module=TRANSFER",
      },
      {
        source: "/en/carRental",
        destination: "/?module=CARRENTAL",
      },
      {
        source: "/en/holidays",
        destination: "/?module=PACKAGE",
      },
      {
        source: "/carRental",
        destination: "/?module=CARRENTAL",
      },
      {
        source: "/holidays",
        destination: "/?module=PACKAGE",
      },
    ];
  },
};

export default nextConfig;
