import fs from "fs";
import path from "path";

function scanAndFix(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (f === "node_modules" || f === ".next" || f === ".git" || f === "bin" || f === "obj") continue;
    const p = path.join(dir, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) {
      scanAndFix(p);
    } else if (f.endsWith(".tsx") || f.endsWith(".ts")) {
      let content = fs.readFileSync(p, "utf-8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        const lines = content.split("\n");
        const idx = lines.findIndex(l => l.trim().startsWith('"use client"') || l.trim().startsWith("'use client'"));
        if (idx > 0) {
          const before = lines.slice(0, idx).filter(l => l.trim() && !l.trim().startsWith("//") && !l.trim().startsWith("/*"));
          if (before.length > 0) {
            console.log(`Fixing ${p}: moving "use client" from line ${idx + 1} to line 1`);
            const useClientLine = lines[idx];
            lines.splice(idx, 1);
            lines.unshift(useClientLine);
            fs.writeFileSync(p, lines.join("\n"), "utf-8");
          }
        }
      }
    }
  }
}

scanAndFix("travel-app/app");
scanAndFix("travel-app/components");
console.log("Scan and fix complete!");

