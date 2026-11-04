// After `vite build`: ship assets/ as-is and put the security headers into dist/, because
// weave's direct deploy uploads dist/ (the root vercel.json is only read on deploys from git).
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";

if (existsSync("assets")) cpSync("assets", "dist/assets", { recursive: true });
for (const f of ["robots.txt", "sitemap.xml"]) cpSync(f, `dist/${f}`);
const { headers, cleanUrls } = JSON.parse(readFileSync("vercel.json", "utf8"));
writeFileSync("dist/vercel.json", JSON.stringify({ cleanUrls, headers }, null, 2));
console.log("postbuild: ok");
