/**
 * Image utilities and fallback URLs for Mobile app
 */

export function getModulePlaceholder(moduleName?: string): string {
  if (!moduleName) return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80";
  const m = moduleName.toLowerCase();
  if (m.includes("hotel")) return "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";
  if (m.includes("tour")) return "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80";
  if (m.includes("package")) return "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";
  if (m.includes("transfer")) return "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80";
  if (m.includes("visa")) return "https://images.unsplash.com/photo-1528702748617-c64d49f918af?auto=format&fit=crop&w=800&q=80";
  if (m.includes("restaurant")) return "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80";
  if (m.includes("flight")) return "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80";
  if (m.includes("cruise")) return "https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=800&q=80";
  if (m.includes("car")) return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80";
  return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80";
}

export function formatRating(val: any): string {
  const n = Number(val);
  return isNaN(n) || n <= 0 ? "4.8" : n.toFixed(1);
}

export function formatDateRange(startDate?: string | Date, endDate?: string | Date): string {
  if (!startDate) return "";
  const d1 = new Date(startDate);
  if (isNaN(d1.getTime())) return String(startDate);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const d1Str = `${d1.getDate()} ${months[d1.getMonth()]}`;
  if (!endDate) return d1Str;
  const d2 = new Date(endDate);
  if (isNaN(d2.getTime())) return d1Str;
  const d2Str = `${d2.getDate()} ${months[d2.getMonth()]}`;
  return `${d1Str} - ${d2Str}`;
}

export function getSafeImageUri(uri?: string, moduleName?: string): string {
  if (uri && uri.trim().length > 0 && (uri.startsWith("http://") || uri.startsWith("https://") || uri.startsWith("data:"))) {
    return uri;
  }
  return getModulePlaceholder(moduleName);
}

