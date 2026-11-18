/**
 * Shared mobile navigation helpers.
 * Ensures module context is passed to detail screens and preserved when returning.
 */

export function buildMobileDetailHref(module: string, id: string): string {
  const upper = (module || "").toUpperCase();
  let base = "/hotels";
  if (upper.includes("BUILDPACKAGE") || upper.includes("BUILD")) base = "/build-package";
  else if (upper.includes("CARRENTAL") || upper.includes("CAR")) base = "/car-rental";
  else if (upper.includes("PACKAGE") || upper.includes("HOLIDAY")) base = "/packages";
  else if (upper.includes("TOUR") || upper.includes("ATTRACTION")) base = "/tours";
  else if (upper.includes("TRANSFER")) base = "/transfers";
  else if (upper.includes("VISA")) base = "/visas";
  else if (upper.includes("RESTAURANT") || upper.includes("DINING")) base = "/restaurants";
  else if (upper.includes("CRUISE")) base = "/cruises";
  else if (upper.includes("FLIGHT")) base = "/flights";
  else if (upper.includes("HOTEL")) base = "/hotels";

  return `${base}/${encodeURIComponent(id)}?module=${upper || "HOTEL"}`;
}

export function handleMobileDetailBack(router: any, module: string) {
  if (router && typeof router.canGoBack === "function" && router.canGoBack()) {
    router.back();
  } else if (router && typeof router.replace === "function") {
    const mod = (module || "HOTEL").toUpperCase();
    router.replace({ pathname: "/(tabs)", params: { module: mod } });
  }
}
