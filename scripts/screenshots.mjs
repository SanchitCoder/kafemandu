#!/usr/bin/env node
/**
 * Screenshots every page at 375 px and 1440 px (full page), plus the Home hero in each time state
 * (morning / afternoon / evening — the clock is faked to Asia/Kathmandu times) and the pinned day story.
 *
 *   node scripts/screenshots.mjs [--base http://localhost:3100] [--out audit/shots] [--only /menu,/reserve]
 * Needs Google Chrome installed (uses playwright-core with the system Chrome).
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg("base", "http://localhost:3100");
const out = path.resolve(arg("out", "audit/shots"));
const only = arg("only", "")?.split(",").filter(Boolean);
fs.mkdirSync(out, { recursive: true });

const pages = ["/", "/menu", "/locations", "/locations/kathmandu", "/locations/pokhara", "/reserve", "/franchise", "/careers", "/shop", "/about", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies", "/this-page-does-not-exist"];
const widths = [375, 1440];
// Asia/Kathmandu is UTC+5:45
const times = { morning: "2026-12-21T02:15:00Z", afternoon: "2026-12-21T07:15:00Z", evening: "2026-12-21T13:45:00Z" };
const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "-"));

const launch = () => chromium.launch({ channel: "chrome" });

async function prime(page) {
  await page.waitForTimeout(1200); // let React hydrate before scrolling
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
}
/**
 * Full-page capture by stitching real viewport screenshots while scrolling. (Playwright's fullPage mode resizes the
 * viewport, which distorts 100svh layouts such as the pinned day story.) Sticky header + contact dock appear only once.
 */
async function captureFull(page, file) {
  const vh = page.viewportSize().height, vw = page.viewportSize().width;
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  const tiles = [];
  for (let i = 0, y = 0; y < H; i++, y += vh) {
    const top = Math.min(y, Math.max(0, H - vh));
    await page.evaluate((t) => window.scrollTo(0, t), top);
    await page.waitForTimeout(450);
    if (i === 1) await page.addStyleTag({ content: "header.sticky, .pointer-events-none.fixed, .theme-dark.fixed{visibility:hidden!important}" });
    tiles.push({ input: await page.screenshot(), left: 0, top });
  }
  await sharp({ create: { width: vw, height: H, channels: 3, background: "#fff" } }).composite(tiles).png().toFile(file);
}
async function dismissBanner(page) {
  await page.evaluate(() => localStorage.setItem("kafemandu:consent:v1", "essential"));
}

// One fresh Chrome per page+width (reusing a browser crashed intermittently on macOS), with one retry.
async function shootPage(p, w) {
  const browser = await launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(base, { waitUntil: "domcontentloaded" });
    await dismissBanner(page);
    await page.goto(base + p, { waitUntil: "networkidle" });
    await prime(page);
    await captureFull(page, path.join(out, `${slug(p)}-${w}.png`));
  } finally { await browser.close().catch(() => {}); }
}
for (const w of widths) {
  for (const p of pages.filter((p) => !only.length || only.includes(p))) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { await shootPage(p, w); console.log("shot", slug(p), w); break; }
      catch (e) { console.log("retry", slug(p), w, attempt, String(e.message).split("\n")[0]); if (attempt === 3) process.exitCode = 1; }
    }
  }
}

// Hero in each time state (viewport only: what a visitor sees first)
if (!only.length || only.includes("/")) {
  for (const w of widths) {
    for (const [name, iso] of Object.entries(times)) {
      const browser = await launch();
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 } });
      const page = await ctx.newPage();
      await page.clock.install({ time: new Date(iso) });
      await page.goto(base, { waitUntil: "domcontentloaded" });
      await dismissBanner(page);
      await page.goto(base, { waitUntil: "networkidle" });
      await page.clock.resume?.();
      await page.waitForTimeout(2200);
      await page.screenshot({ path: path.join(out, `hero-${name}-${w}.png`) });
      const active = await page.locator('#day-toggle-label + [role="radiogroup"] [role="radio"][aria-checked="true"]').textContent();
      console.log(`hero ${name} ${w}: toggle shows "${active}"`);
      await browser.close();
    }
  }
  // Pinned story at 1440: four scroll positions
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await dismissBanner(page);
  const box = await page.evaluate(() => { const el = document.querySelector(".story-pinned > div"); const r = el.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; });
  for (const [i, f] of [0.02, 0.36, 0.68, 0.98].entries()) {
    await page.evaluate((y) => window.scrollTo(0, y), box.top + (box.h - 900) * f);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(out, `story-${i + 1}-1440.png`) });
  }
  await browser.close();
}
console.log("done →", out);
