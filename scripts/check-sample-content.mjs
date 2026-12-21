#!/usr/bin/env node
/**
 * Build guard: FAILS a production build while any `sample: true` entry remains in src/content/*.ts,
 * unless ALLOW_SAMPLE_CONTENT=true (staging/preview builds). Also reports remaining TODOs + stock photos.
 * Runs automatically before `next build` (see package.json "build").
 */
import fs from "node:fs";
import path from "node:path";
import nextEnv from "@next/env";

const root = path.resolve(import.meta.dirname, "..");
nextEnv.loadEnvConfig(root, process.env.NODE_ENV !== "production");
const dir = path.join(root, "src/content");

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const hits = [];
let todos = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".generated.ts"))) {
  const raw = fs.readFileSync(path.join(dir, f), "utf8");
  todos += (raw.match(/TODO/g) ?? []).length;
  stripComments(raw).split("\n").forEach((line, i) => {
    if (/\bsample:\s*true\b/.test(line)) hits.push(`${f}: ${line.trim().slice(0, 90)}`);
  });
}

const allowed = process.env.ALLOW_SAMPLE_CONTENT === "true";
console.log(`[content check] ${hits.length} sample item(s), ${todos} TODO marker(s) in src/content.`);
if (hits.length && !allowed) {
  console.error(`\n✘ Production build blocked: sample content is still present.\n`);
  hits.slice(0, 12).forEach((h) => console.error("  • " + h));
  if (hits.length > 12) console.error(`  … and ${hits.length - 12} more`);
  console.error(`\nReplace the samples with real content (remove \`sample: true\`), or set ALLOW_SAMPLE_CONTENT=true for a staging build.\n`);
  process.exit(1);
}
if (hits.length) console.warn("[content check] ALLOW_SAMPLE_CONTENT=true — shipping sample content (staging only).");
