"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAppConfig } from "@/components/RemoteConfigProvider";

export default function FloatingWhatsApp() {
  const { branding, contacts, brandKey } = useAppConfig();
  const [hasExternalWidget, setHasExternalWidget] = useState(false);

  const brandNormalized = (branding.name || "").toLowerCase();
  const isWanderly =
    brandKey === "wanderly" ||
    brandNormalized.includes("gujju") ||
    brandNormalized.includes("wanderly");

  useEffect(() => {
    // Detect if a third-party WhatsApp or live-chat widget is already active in the DOM
    const checkForExternalWidget = () => {
      // Check for any external anchor tag linking to WhatsApp or any widget iframe/container
      const candidates = document.querySelectorAll(
        'a[href*="wa.me"]:not([data-floating-wa]), a[href*="whatsapp.com"]:not([data-floating-wa]), [id*="whatsapp" i]:not([data-floating-wa]), [class*="whatsapp" i]:not([data-floating-wa]), [aria-label*="whatsapp" i]:not([data-floating-wa]), [id*="wati"], [class*="wati"], [id*="gallabox"], [class*="gallabox"], iframe[src*="whatsapp"]'
      );
      if (candidates.length > 0) {
        setHasExternalWidget(true);
      }
    };

    checkForExternalWidget();
    const timer = setInterval(checkForExternalWidget, 1000);
    return () => clearInterval(timer);
  }, []);

  const pathname = usePathname();
  const isTechnoheaven =
    brandKey === "mytravel" ||
    brandNormalized.includes("techno");

  // On GujjuTours, an external WhatsApp widget is loaded by the brand, or to avoid duplicate buttons
  // On Technoheaven home page, hide WhatsApp to keep the Figma layout clean
  if (isWanderly || hasExternalWidget || (isTechnoheaven && pathname === "/")) {
    return null;
  }

  const rawPhone = contacts.phones[0]?.value || branding.phone || "+91 9875095616";
  const cleanPhone = rawPhone.replace(/[^\d+]/g, "").replace(/^\+/, "");
  const whatsappUrl = `https://wa.me/${cleanPhone || "919875095616"}?text=${encodeURIComponent(
    `Hi ${branding.name || "GujjuTours"}, I'd like to enquire about packages and bookings!`
  )}`;

  return (
    <aside
      data-floating-wa="true"
      aria-label="Support chat"
      className="fixed bottom-6 right-6 z-50 flex items-center group select-none pointer-events-auto"
    >
      <a
        data-floating-wa="true"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex items-center gap-2.5 rounded-full bg-[#25D366] text-white pl-3.5 pr-4 py-2.5 shadow-xl hover:bg-[#20bd5a] hover:scale-105 active:scale-95 transition-all duration-300 ring-4 ring-white/70"
      >
        <svg
          className="h-6 w-6 fill-current shrink-0"
          viewBox="0 0 24 24"
        >
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.699c.974.57 1.954.88 2.796.88 3.179 0 5.767-2.587 5.767-5.766.001-3.182-2.585-5.766-5.767-5.766zm3.374 8.204c-.14.394-.813.738-1.121.785-.308.046-.708.077-2.035-.472-1.701-.703-2.793-2.433-2.879-2.548-.084-.114-.693-.923-.693-1.761 0-.838.439-1.25.596-1.422.156-.171.341-.215.455-.215.114 0 .228.001.328.006.105.006.246-.04.385.294.14.336.478 1.168.52 1.253.042.086.071.187.014.3-.057.114-.086.186-.17.286-.086.1-.18.223-.257.3-.086.086-.175.18-.075.352.1.171.444.733.953 1.186.654.582 1.205.762 1.376.848.171.086.271.071.371-.043.1-.114.428-.499.542-.67.114-.171.228-.143.385-.086.157.057.997.47 1.168.556.171.086.285.128.328.2.043.072.043.414-.097.808zM12.042 2C6.502 2 2.01 6.49 2.01 12.03c0 1.974.57 3.816 1.558 5.378L2 22l4.743-1.528c1.503.908 3.26 1.433 5.141 1.433 5.54 0 10.032-4.49 10.032-10.03S17.582 2 12.042 2zm0 18.254c-1.63 0-3.14-.492-4.407-1.336l-.316-.21-2.825.91.928-2.753-.23-.339c-.93-1.365-1.474-3.003-1.474-4.757 0-4.577 3.723-8.3 8.3-8.3 4.577 0 8.3 3.723 8.3 8.3 0 4.578-3.723 8.3-8.3 8.3z" />
        </svg>
        <span className="text-xs font-bold tracking-wide">Chat with us</span>
      </a>
    </aside>
  );
}
