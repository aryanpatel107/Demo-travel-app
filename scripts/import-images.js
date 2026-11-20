/**
 * Image Import Script
 * Reads a folder: seed-images/<module>/<item-slug>/main.jpg, 1.jpg, 2.jpg, 3.jpg
 * Validates presence of required main.jpg for every item folder.
 * Computes SHA-256 file hash and fails immediately on duplicates.
 * Never guesses photos.
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function computeFileHash(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

function importImages(seedFolder = "seed-images") {
  const rootDir = path.isAbsolute(seedFolder)
    ? seedFolder
    : path.resolve(process.cwd(), seedFolder);

  console.log(`[Image Import] Scanning root folder: ${rootDir}`);

  if (!fs.existsSync(rootDir)) {
    console.error(`[Image Import ERROR] Folder does not exist: ${rootDir}`);
    process.exit(1);
  }

  const modules = fs
    .readdirSync(rootDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  if (modules.length === 0) {
    console.warn(`[Image Import] No module directories found in ${rootDir}. Expected seed-images/<module>/<item-slug>/`);
    return;
  }

  const seenHashes = new Map();
  const manifest = [];
  let totalFiles = 0;

  for (const mod of modules) {
    const modDir = path.join(rootDir, mod);
    const itemDirs = fs
      .readdirSync(modDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const slug of itemDirs) {
      const itemDir = path.join(modDir, slug);
      const allFiles = fs.readdirSync(itemDir).filter((f) => {
        const ext = path.extname(f).toLowerCase();
        return [".jpg", ".jpeg", ".png", ".webp"].includes(ext);
      });

      // 1. Check for required main image
      const hasMain = allFiles.some((f) => path.parse(f).name.toLowerCase() === "main");
      if (!hasMain) {
        console.error(
          `\n❌ [VALIDATION FAILED] Item '${slug}' in module '${mod}' is MISSING required 'main.jpg' (or main.png/webp).`
        );
        console.error(`Directory: ${itemDir}`);
        console.error(`Found files: ${allFiles.join(", ") || "none"}`);
        console.error(`Aborting. Never guess photos.\n`);
        process.exit(1);
      }

      // Sort files: main first, then gallery (1, 2, 3...)
      allFiles.sort((a, b) => {
        const isAMain = path.parse(a).name.toLowerCase() === "main";
        const isBMain = path.parse(b).name.toLowerCase() === "main";
        if (isAMain) return -1;
        if (isBMain) return 1;
        return a.localeCompare(b, undefined, { numeric: true });
      });

      let sortOrder = 0;
      for (const file of allFiles) {
        const filePath = path.join(itemDir, file);
        const hash = computeFileHash(filePath);

        // 2. Check for duplicate hash
        if (seenHashes.has(hash)) {
          const original = seenHashes.get(hash);
          console.error(
            `\n❌ [DUPLICATE DETECTED] Duplicate image content detected by SHA-256 hash!`
          );
          console.error(`Current file:  ${filePath}`);
          console.error(`Existing file: ${original}`);
          console.error(`Hash: ${hash}`);
          console.error(`Aborting import.\n`);
          process.exit(1);
        }

        seenHashes.set(hash, filePath);

        const isMain = path.parse(file).name.toLowerCase() === "main";
        manifest.push({
          module: mod.toUpperCase(),
          itemSlug: slug,
          role: isMain ? "main" : "gallery",
          sortOrder: isMain ? 0 : ++sortOrder,
          filename: file,
          hash,
          relUrl: `/images/${mod.toLowerCase()}/${slug}/${file}`,
        });
        totalFiles++;
      }
    }
  }

  const manifestPath = path.join(rootDir, "import-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");

  console.log(`\n✅ [Image Import Verified]`);
  console.log(`- Total valid images scanned: ${totalFiles}`);
  console.log(`- Unique content hashes: ${seenHashes.size}`);
  console.log(`- Items processed across ${modules.length} modules`);
  console.log(`- Manifest generated: ${manifestPath}\n`);
}

// CLI execution
const targetFolder = process.argv[2] || "seed-images";
importImages(targetFolder);
