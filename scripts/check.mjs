// Structural checks mirroring weave's design-guide/_base.md floor, adapted to React:
// page metadata lives in the .html entries, headings live in the JSX.
import { existsSync, readFileSync, readdirSync } from "node:fs";

const failures = [];
const read = (f) => readFileSync(f, "utf8");
const jsx = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.[jt]sx?$/.test(f)).map((f) => `${dir}/${f}`) : []);

const entries = readdirSync(".").filter((f) => f.endsWith(".html"));
if (!entries.length) failures.push("no html pages found");
for (const page of entries) {
  const html = read(page);
  if (!/<html[^>]+lang=/i.test(html)) failures.push(`${page}: <html> needs a lang attribute`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${page}: missing a non-empty <title>`);
  if (!/<meta[^>]+name=["']description["']/i.test(html)) failures.push(`${page}: missing meta description`);
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) failures.push(`${page}: missing viewport meta`);
}

for (const f of jsx("src/pages")) {
  const h1 = (read(f).match(/<h1[\s>]/g) ?? []).length;
  if (h1 > 1) failures.push(`${f}: a page has at most one <h1>, found ${h1}`);
}
for (const f of [...jsx("src/sections"), ...jsx("src/components")]) {
  const src = read(f);
  // A section owns no <h1> unless it is a page's hero (it must say so in its name).
  if (/<h1[\s>]/.test(src) && !/hero/.test(f)) failures.push(`${f}: only a *-hero section may contain the page's <h1>; use <h2>`);
}
for (const f of [...jsx("src/pages"), ...jsx("src/sections"), ...jsx("src/components")]) {
  for (const img of read(f).match(/<img\b[^>]*>/g) ?? []) {
    if (!/\balt=/.test(img)) failures.push(`${f}: <img> without alt text`);
  }
}

if (!existsSync("styles/tokens.css")) failures.push("styles/tokens.css is missing");

if (failures.length) {
  console.error(`check: ${failures.length} problem(s)`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`check: ok (${entries.length} page(s))`);
