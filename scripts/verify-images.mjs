/**
 * Verifies the image catalogue (brief §9.2):
 *   - every catalogued image exists locally and decodes, at the size recorded in images.generated.ts
 *   - every image has meaningful alt text (>= 12 chars) in src/content/images.ts
 *   - every image has a CREDITS.md row with a source URL
 *   - every "/images/..." path referenced from src exists
 *   - with --online: every source URL still resolves (HEAD/GET)
 * Usage: node scripts/verify-images.mjs [--online]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const online = process.argv.includes("--online");
const gen = fs.readFileSync(path.join(root, "src/content/images.generated.ts"), "utf8");
const body = gen.slice(gen.indexOf("{", gen.indexOf("imageFiles")), gen.lastIndexOf("}") + 1);
const files = JSON.parse(body);
const meta = fs.readFileSync(path.join(root, "src/content/images.ts"), "utf8");
const credits = fs.readFileSync(path.join(root, "public/images/CREDITS.md"), "utf8");

let bad = 0;
const fail = (m) => { bad++; console.error("✗", m); };

for (const [key, f] of Object.entries(files)) {
  const abs = path.join(root, "public", f.src);
  if (!fs.existsSync(abs)) { fail(`${key}: missing file ${f.src}`); continue; }
  const m = await sharp(abs).metadata().catch(() => null);
  if (!m) fail(`${key}: cannot decode ${f.src}`);
  else if (m.width !== f.width || m.height !== f.height) fail(`${key}: size ${m.width}x${m.height} != recorded ${f.width}x${f.height}`);
  const alt = new RegExp(`"${key}":\\s*\\{\\s*alt:\\s*"([^"]+)"`).exec(meta)?.[1];
  if (!alt || alt.length < 12) fail(`${key}: missing or too-short alt text`);
  if (!credits.includes(path.basename(f.src)) || !credits.includes(f.sourceUrl)) fail(`${key}: not credited in CREDITS.md`);
  if (online) {
    const r = await fetch(f.sourceUrl, { method: "GET", redirect: "follow" }).catch(() => null);
    if (!r || !r.ok) fail(`${key}: source URL did not resolve (${f.sourceUrl})`);
  }
}

// every referenced /images path exists
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const file of walk(path.join(root, "src")).filter((f) => /\.(tsx?|css)$/.test(f))) {
  for (const m of fs.readFileSync(file, "utf8").matchAll(/["'`](\/images\/[\w./-]+\.(?:jpg|jpeg|png|webp|avif|svg))["'`]/g)) {
    if (!fs.existsSync(path.join(root, "public", m[1]))) fail(`${path.relative(root, file)} references missing ${m[1]}`);
  }
}
// hot-linking guard
for (const file of walk(path.join(root, "src")).filter((f) => /\.(tsx?|css)$/.test(f))) {
  const t = fs.readFileSync(file, "utf8");
  if (/https?:\/\/(images\.unsplash|images\.pexels|plus\.unsplash)/.test(t)) fail(`${path.relative(root, file)} hot-links a stock CDN`);
}

console.log(`${Object.keys(files).length} images checked${online ? " (online)" : ""}: ${bad ? bad + " problem(s)" : "all OK"}`);
process.exit(bad ? 1 : 0);
