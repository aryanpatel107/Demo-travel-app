
import type { Metadata } from "next";
import { headers } from "next/headers";

import "./globals.css";
import "@/styles/technoheaven-figma.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import BrandStartup from "@/components/BrandStartup";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { RemoteConfigProvider } from "@/components/RemoteConfigProvider";
import {
  resolveCurrentHostname,
  HOSTNAME_TO_BRAND,
  type BrandName,
  type SupportedHostname,
} from "@/config";

const fraunces = { variable: "font-serif" };
const inter = { variable: "font-sans" };
const plexMono = { variable: "font-mono" };

export const metadata: Metadata = {
  title: "Travel",
  description: "Travel website",
};

async function detectRequestedHostname(): Promise<SupportedHostname> {
  try {
    const headerList = await headers();

    return resolveCurrentHostname({
      headers: headerList,
    });
  } catch {
    return resolveCurrentHostname();
  }
}

import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { LocalizationProvider } from "@/components/localization/LocalizationContext";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialHostname = await detectRequestedHostname();
  const initialBrand: BrandName = HOSTNAME_TO_BRAND[initialHostname] || "wanderly";

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-sand font-body text-ink antialiased">
        <RemoteConfigProvider
          initialBrand={initialBrand}
          initialHostname={initialHostname}
        >
          <LocalizationProvider>
            <ToastProvider>
              <AuthProvider>
                <WishlistProvider>
                  <BrandStartup />

                  <Navbar />

                  <main className="flex-1">
                    {children}
                  </main>

                  <Footer />
                  <FloatingWhatsApp />
                </WishlistProvider>
              </AuthProvider>
            </ToastProvider>
          </LocalizationProvider>
        </RemoteConfigProvider>
      </body>
    </html>
  );
}

