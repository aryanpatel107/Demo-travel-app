import localHashes from "./localFileHashes.json";

/**
 * Strips query string and hash from a URL or file path.
 */
export function stripQueryAndHash(input: string): string {
  if (!input || typeof input !== "string") return "";
  const [withoutHash] = input.trim().split("#");
  const [withoutQuery] = withoutHash.split("?");
  return withoutQuery.trim();
}

/**
 * Returns the unique identity of an image:
 * - Unsplash: photo ID (e.g. "photo-1548574505-5e239809ee19")
 * - Pexels: photo ID (e.g. "1149831")
 * - Local file: SHA-256 hash of the file bytes (from local file hash registry or fs in Node)
 * - Raw Buffer / Uint8Array (Node): SHA-256 hash of bytes
 */
export function imageIdentity(input: string | Uint8Array | null | undefined): string {
  if (!input) return "";

  // If Uint8Array or Buffer in Node/modern JS
  if (typeof input !== "string") {
    try {
      // In Node.js or browser with Web Crypto
      if (typeof window === "undefined") {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const crypto = require("crypto");
        return crypto.createHash("sha256").update(input).digest("hex");
      }
    } catch {
      // Fallback
    }
    return "";
  }

  const clean = stripQueryAndHash(input);
  if (!clean) return "";

  // 1. Unsplash: extract photo ID
  if (clean.includes("images.unsplash.com/")) {
    const parts = clean.split("images.unsplash.com/");
    const pathPart = parts[1] || "";
    // Remove leading slashes and extract base identifier
    const id = pathPart.replace(/^\/+/, "").toLowerCase();
    return id.startsWith("photo-") ? id : `unsplash:${id}`;
  }

  // 2. Pexels: extract photo ID
  if (clean.includes("pexels.com/photos/")) {
    const match = clean.match(/photos\/(\d+)/i);
    if (match) {
      return `pexels:${match[1]}`;
    }
  }

  // 3. Local file path: lookup in precomputed SHA-256 hash registry
  const lowerPath = clean.toLowerCase();
  const hashRegistry = localHashes as Record<string, string>;
  if (hashRegistry[lowerPath]) {
    return hashRegistry[lowerPath];
  }
  // Try normalized path
  if (!lowerPath.startsWith("/") && hashRegistry["/" + lowerPath]) {
    return hashRegistry["/" + lowerPath];
  }

  // If in Node.js runtime, calculate SHA-256 directly from filesystem if file exists
  if (typeof window === "undefined") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const fs = require("fs");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const path = require("path");
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const crypto = require("crypto");

      const candidatePaths = [
        path.join(process.cwd(), "public", clean),
        path.join(process.cwd(), "travel-app", "public", clean),
        path.resolve(clean),
      ];

      for (const cp of candidatePaths) {
        if (fs.existsSync(cp) && fs.statSync(cp).isFile()) {
          const buf = fs.readFileSync(cp);
          return crypto.createHash("sha256").update(buf).digest("hex");
        }
      }
    } catch {
      // ignore
    }
  }

  // 4. Other web URLs or standard paths
  try {
    const url = new URL(clean);
    return `${url.hostname.toLowerCase()}${url.pathname.toLowerCase()}`;
  } catch {
    return clean.toLowerCase();
  }
}
