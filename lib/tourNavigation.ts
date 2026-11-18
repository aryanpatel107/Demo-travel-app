export function buildTourDetailHref(tour: {
  id: string;
  title?: string;
  city?: string;
  category?: string;
}): string {
  const city = (tour.city || "global")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const category = (tour.category || "attractions")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const title = (tour.title || tour.id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `/tours/${city}/${category}/${title}-${tour.id}?module=TOUR`;
}

export function extractTourId(segment: string): string {
  if (!segment) return "";
  const decoded = decodeURIComponent(segment);
  if (decoded.startsWith("act-") || decoded.startsWith("tour-") || decoded.startsWith("th-tour-")) {
    return decoded;
  }
  const match = decoded.match(/(act-[a-z0-9-]+|tour-[a-z0-9-]+|th-tour-[a-z0-9-]+)$/i);
  if (match) return match[1];
  return decoded;
}
