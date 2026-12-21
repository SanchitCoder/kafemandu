/**
 * axe-core audit (WCAG 2.2 AA tags) for every page at 375 and 1440, with the consent banner showing (first visit)
 * and in each hero time state for the Home page.
 * Usage: node scripts/audit-axe.mjs [--base http://localhost:3100] [--only /,/menu]
 */
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg("base", "http://localhost:3100");
const only = arg("only", "")?.split(",").filter(Boolean);
const pages = ["/", "/menu", "/locations", "/locations/kathmandu", "/locations/pokhara", "/reserve", "/franchise", "/careers", "/shop", "/about", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies", "/this-page-does-not-exist"];
const times = { morning: "2026-12-21T02:15:00Z", afternoon: "2026-12-21T07:15:00Z", evening: "2026-12-21T13:45:00Z" };
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

let total = 0;
async function run(label, p, w, { time, consent } = {}) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    if (time) await page.clock.install({ time: new Date(times[time]) });
    if (consent) { await page.goto(base, { waitUntil: "domcontentloaded" }); await page.evaluate(() => localStorage.setItem("kafemandu:consent:v1", "essential")); }
    await page.goto(base + p, { waitUntil: "networkidle" });
    if (time) await page.clock.resume?.();
    await page.waitForTimeout(1200);
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    total += r.violations.length;
    console.log(`${r.violations.length ? "✗" : "✓"} ${label} ${p} @${w}${time ? " " + time : ""}${consent ? "" : " (banner)"}: ${r.violations.length} violation(s), ${r.passes.length} rules passed`);
    for (const v of r.violations) {
      console.log(`    - [${v.impact}] ${v.id}: ${v.help}`);
      for (const n of v.nodes.slice(0, 3)) console.log(`        ${n.target.join(" ")}  ${(n.failureSummary || "").split("\n")[1] ?? ""}`);
    }
  } finally { await browser.close().catch(() => {}); }
}

for (const p of pages.filter((p) => !only.length || only.includes(p))) {
  for (const w of [375, 1440]) {
    for (let a = 1; a <= 2; a++) { try { await run("page", p, w, { consent: true }); break; } catch (e) { if (a === 2) { console.log("error", p, w, String(e.message).split("\n")[0]); total++; } } }
  }
}
if (!only.length || only.includes("/")) {
  for (const t of Object.keys(times)) for (const w of [375, 1440]) { try { await run("hero", "/", w, { time: t, consent: true }); } catch (e) { console.log("error hero", t, w, String(e.message).split("\n")[0]); total++; } }
  for (const w of [375, 1440]) { try { await run("banner", "/", w, { consent: false }); } catch (e) { console.log("error banner", w); total++; } }
}
console.log(total ? `\n${total} axe violation(s)` : "\nNo axe violations.");
process.exit(total ? 1 : 0);
