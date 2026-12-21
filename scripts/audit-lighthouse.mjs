/**
 * Lighthouse (mobile, default throttling) for Home, Menu, Reserve and Franchise.
 * Run against a PRODUCTION server:  npm run build && npm run start -- -p 3200   then
 *   node scripts/audit-lighthouse.mjs --base http://localhost:3200
 * Targets (brief §8): Performance, Accessibility, Best Practices, SEO >= 90; LCP < 2.5 s; CLS < 0.1.
 */
import fs from "node:fs";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg("base", "http://localhost:3200");
const pages = (arg("pages", "/,/menu,/reserve,/franchise")).split(",");
fs.mkdirSync("audit/lighthouse", { recursive: true });

let failed = 0;
for (const p of pages) {
  const chrome = await chromeLauncher.launch({ chromePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", chromeFlags: ["--headless=new", "--no-sandbox"] });
  try {
    const { lhr } = await lighthouse(base + p, { port: chrome.port, output: "json", logLevel: "error", formFactor: "mobile", screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false } });
    const s = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]));
    const lcp = lhr.audits["largest-contentful-paint"].numericValue / 1000;
    const cls = lhr.audits["cumulative-layout-shift"].numericValue;
    const tbt = lhr.audits["total-blocking-time"].numericValue;
    const ok = Object.values(s).every((v) => v >= 90) && lcp < 2.5 && cls < 0.1;
    if (!ok) failed++;
    console.log(`${ok ? "✓" : "✗"} ${p}  perf ${s.performance}  a11y ${s.accessibility}  bp ${s["best-practices"]}  seo ${s.seo}  | LCP ${lcp.toFixed(2)}s  CLS ${cls.toFixed(3)}  TBT ${Math.round(tbt)}ms`);
    fs.writeFileSync(`audit/lighthouse/${p === "/" ? "home" : p.slice(1).replace(/\//g, "-")}.json`, JSON.stringify(lhr));
    for (const a of Object.values(lhr.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative" && a.scoreDisplayMode !== "notApplicable" && !["metrics"].includes(a.id)).slice(0, 8))
      console.log(`    - ${a.id}: ${a.title} (${a.displayValue ?? Math.round(a.score * 100)})`);
  } finally { await chrome.kill(); }
}
process.exit(failed ? 1 : 0);
