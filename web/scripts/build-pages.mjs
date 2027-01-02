import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { publicOrigin } from "../lib/publication.ts";
import { checkExport } from "./check-export.mjs";

// Use the same npm on Windows and Linux. Running the full lifecycle creates
// thumbnails and the entry point, too. CF_PAGES_URL is a per-deploy URL.
const origin = publicOrigin(process.env.SITE_URL);
if (!origin) console.warn("Sin SITE_URL, el sitio se genera con noindex.");
execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], {
  stdio: "inherit",
  env: { ...process.env, SC_STATIC_PREVIEW: "1" },
});
await writeFile("out/_redirects", `/ ${origin ?? ""}/es/ 301\n`);
await writeFile("out/_headers", `/*
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`);
await checkExport("out", origin);
