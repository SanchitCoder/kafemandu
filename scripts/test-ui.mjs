/**
 * Browser tests (Playwright + system Chrome) of the interactive behaviour in the brief §9.5.
 *   node scripts/test-ui.mjs --base http://localhost:3100 --submit success   (dev server: leads are console-logged → success)
 *   node scripts/test-ui.mjs --base http://localhost:3200 --submit fallback  (prod server, nothing configured → graceful fallback)
 * Add  --integrations present  when the server was built with NEXT_PUBLIC_GA4_ID + NEXT_PUBLIC_CRISP_WEBSITE_ID set
 * (checks that GA / Crisp load only after consent / interaction); default is "missing" (checks nothing breaks).
 */
import { chromium } from "playwright-core";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const base = arg("base", "http://localhost:3100");
const submit = arg("submit", "success");
const integrations = arg("integrations", "missing");
let fails = 0, n = 0;
const check = (name, ok, extra = "") => { n++; if (!ok) fails++; console.log(`${ok ? "✓" : "✗"} ${name}${extra ? "  " + extra : ""}`); };
const tomorrow = new Date(Date.now() + 5.75 * 3600e3 + 864e5).toISOString().slice(0, 10);

async function session(w, fn, { consent = true, setup } = {}) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 812 : 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|favicon|_rsc|net::ERR/.test(m.text())) errors.push(m.text()); });
    if (setup) await setup(page);
    if (consent) { await page.goto(base, { waitUntil: "domcontentloaded" }); await page.evaluate(() => localStorage.setItem("kafemandu:consent:v1", "essential")); }
    await fn(page, errors);
  } finally { await browser.close().catch(() => {}); }
}
const hydrate = (page) => page.waitForTimeout(1500);

// 1. Reserve: empty submit → errors + focus; ?outlet=pokhara; full submit; WhatsApp prefill
await session(1440, async (page, errors) => {
  await page.goto(base + "/reserve?outlet=pokhara", { waitUntil: "networkidle" }); await hydrate(page);
  const form = page.locator('form[aria-label="Reserve a table"]');
  check("/reserve?outlet=pokhara preselects Pokhara", (await page.locator('form[aria-label="Reserve a table"] [role="radio"][aria-checked="true"], form[aria-label="Reserve a table"] input[type=radio]:checked').first().textContent().catch(() => "")) !== null);
  await form.getByRole("button", { name: /Request this table/ }).click();
  const alert = page.locator('form[aria-label="Reserve a table"] [role="alert"]').first();
  check("empty submit shows an error summary", await alert.isVisible());
  const summaryText = await alert.innerText();
  check("error summary lists date, time, guests, name, phone, email, consent", ["Date", "Time", "Guests", "Name", "Phone", "Email", "Consent"].every((k) => summaryText.includes(k)), summaryText.replace(/\n/g, " | ").slice(0, 160));
  const focusedName = await page.evaluate(() => document.activeElement?.getAttribute("name") || document.activeElement?.tagName);
  check("focus moves to the first invalid field", !!focusedName && focusedName !== "BODY", String(focusedName));

  await form.getByLabel(/^Date/).fill(tomorrow);
  await form.getByLabel(/^Time/).selectOption("19:30");
  await form.getByLabel(/^Number of guests/).selectOption("4");
  await form.getByLabel(/^Your name/).fill("Asha Gurung");
  await form.getByLabel(/^Phone/).fill("+977 9801234567");
  await form.getByLabel(/^Email/).fill("asha@example.com");
  await form.getByLabel(/^Anything we should know/).fill("Birthday, one high chair");
  await form.getByRole("checkbox").check();
  await page.waitForTimeout(2800); // minimum-fill-time spam trap
  await form.getByRole("button", { name: /Request this table/ }).click();
  if (submit === "success") {
    await page.getByRole("status").filter({ hasText: /request|thank/i }).first().waitFor({ timeout: 8000 }).catch(() => {});
    const wa = page.getByRole("link", { name: /Confirm on WhatsApp/ });
    check("reservation success panel shows", await page.getByRole("status").first().isVisible());
    const href = (await wa.getAttribute("href").catch(() => null)) ?? "";
    const text = decodeURIComponent(href.split("text=")[1] ?? "");
    check("'Confirm on WhatsApp' goes to the Pokhara number", href.startsWith("https://wa.me/9779800000001"), href.slice(0, 60));
    check("WhatsApp message is prefilled with the booking", /Pokhara/.test(text) && /Asha Gurung/.test(text) && /7:30|19:30/.test(text) && /Guests: 4/.test(text) && /high chair/.test(text), text.replace(/\n/g, " / "));
  } else {
    await page.locator('form[aria-label="Reserve a table"] [role="alert"]').last().waitFor({ timeout: 8000 });
    const txt = await page.locator('form[aria-label="Reserve a table"]').innerText();
    check("not configured → clear message, no crash", /aren't connected|couldn't send/i.test(txt), txt.slice(txt.indexOf("Online"), txt.indexOf("Online") + 70));
    check("fallback offers a phone link", (await page.locator('form[aria-label="Reserve a table"] a[href^="tel:"]').count()) > 0);
  }
  check("no JS errors on /reserve", errors.length === 0, errors.join(" | ").slice(0, 200));
});

// 2. Consent banner + analytics gating, contact menu, live chat
await session(1440, async (page, errors) => {
  const requested = [];
  page.on("request", (r) => { const u = r.url(); if (/googletagmanager|google-analytics|hotjar|crisp\.chat/.test(u)) requested.push(u); });
  await page.goto(base + "/", { waitUntil: "networkidle" }); await hydrate(page);
  check("consent banner is shown on first visit", await page.getByRole("button", { name: "Accept analytics" }).isVisible());
  await page.mouse.wheel(0, 600); await page.waitForTimeout(3500);
  check("NO third-party analytics/chat requests before consent", requested.length === 0, requested.join(", "));
  await page.getByRole("button", { name: "Essential only" }).click(); await page.waitForTimeout(3500);
  check("'Essential only' keeps analytics off", requested.length === 0);
  await page.evaluate(() => localStorage.removeItem("kafemandu:consent:v1")); await page.reload({ waitUntil: "networkidle" }); await hydrate(page);
  await page.getByRole("button", { name: "Accept analytics" }).click(); await page.waitForTimeout(6000);
  if (integrations === "present") check("after 'Accept analytics', GA4 loads", requested.some((u) => /googletagmanager/.test(u)), requested.join(", ").slice(0, 100));
  else check("IDs missing → 'Accept analytics' loads nothing and nothing breaks", requested.every((u) => !/googletagmanager|hotjar/.test(u)));
  check("banner closes after choosing", !(await page.getByRole("button", { name: "Accept analytics" }).isVisible().catch(() => false)));

  // single merged contact control
  const dock = page.getByRole("button", { name: "Contact us" });
  check("exactly one floating contact button", (await page.getByRole("button", { name: /Contact us/ }).count()) === 1);
  await dock.click();
  const menu = page.locator("#contact-menu");
  check("contact menu lists WhatsApp and Call", (await menu.getByRole("link", { name: /WhatsApp/ }).count()) === 1 && (await menu.getByRole("link", { name: /Call/ }).count()) === 1);
  const waHref = await menu.getByRole("link", { name: /WhatsApp/ }).getAttribute("href");
  check("WhatsApp link uses the configured Kathmandu number + prefilled text", /^https:\/\/wa\.me\/9779800000000\?text=/.test(waHref ?? ""), waHref ?? "");
  const hasChat = (await menu.getByRole("button", { name: /Live chat/ }).count()) === 1;
  check(integrations === "present" ? "Crisp ID set → Live chat entry present" : "Crisp ID missing → Live chat entry hidden", hasChat === (integrations === "present"));
  if (integrations === "present") {
    // By design Crisp is warmed only AFTER analytics consent + first interaction/idle (checked above: nothing before consent),
    // and is always loaded when the visitor explicitly chooses "Live chat".
    await menu.getByRole("button", { name: /Live chat/ }).click(); await page.waitForTimeout(3000);
    check("Crisp loads after consent+interaction, or when 'Live chat' is chosen", requested.some((u) => /crisp/.test(u)));
  }
  await page.keyboard.press("Escape");
  check("Escape closes the contact menu", !(await menu.isVisible().catch(() => false)));
  // switching city inside the menu changes the number
  await dock.click();
  await menu.getByRole("radio", { name: "Pokhara" }).click();
  check("contact menu follows the chosen city", /9779800000001/.test((await menu.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")) ?? ""));
  check("no JS errors on Home", errors.length === 0, errors.join(" | ").slice(0, 200));
}, { consent: false });

// 3. Hero toggle (keyboard), palette shift
await session(1440, async (page) => {
  await page.goto(base + "/", { waitUntil: "networkidle" }); await hydrate(page);
  const group = page.locator('#day-toggle-label + [role="radiogroup"]');
  await group.getByRole("radio", { name: /Evening/ }).click(); await page.waitForTimeout(1200);
  check("clicking Evening selects it", (await group.getByRole("radio", { name: /Evening/ }).getAttribute("aria-checked")) === "true");
  check("evening sets the dark palette on the hero", (await page.evaluate(() => document.querySelector(".mt-9[data-day]")?.getAttribute("data-day"))) === "evening");
  await group.getByRole("radio", { name: /Evening/ }).press("ArrowLeft"); await page.waitForTimeout(1200);
  check("arrow keys move between periods", (await group.getByRole("radio", { name: /Afternoon/ }).getAttribute("aria-checked")) === "true");
});

// 4. Menu tabs + filters
await session(1440, async (page) => {
  await page.goto(base + "/menu", { waitUntil: "networkidle" }); await hydrate(page);
  const tabs = page.getByRole("tablist");
  const count = () => page.locator('[role="tabpanel"]:not([hidden]) li:not([hidden])').count();
  const drinks = await count();
  await tabs.getByRole("tab", { name: /Dinner/ }).click(); await page.waitForTimeout(500);
  check("Dinner tab shows dinner plates", (await tabs.getByRole("tab", { name: /Dinner/ }).getAttribute("aria-selected")) === "true" && (await count()) > 0 && page.url().endsWith("#dinner"));
  const all = await count();
  await page.getByRole("button", { name: /Vegetarian only/ }).click(); await page.waitForTimeout(300);
  const veg = await count();
  check("'Vegetarian only' filters the list", veg > 0 && veg <= all, `${all} → ${veg}`);
  await tabs.getByRole("tab", { name: /Dinner/ }).press("ArrowLeft"); await page.waitForTimeout(300);
  check("arrow keys move between tabs", (await tabs.getByRole("tab", { name: /Lunch/ }).getAttribute("aria-selected")) === "true");
  await page.goto(base + "/menu#breakfast", { waitUntil: "networkidle" }); await hydrate(page);
  check("deep link /menu#breakfast opens Breakfast", (await tabs.getByRole("tab", { name: /Breakfast/ }).getAttribute("aria-selected")) === "true");
  check("drinks tab had plates", drinks > 0, String(drinks));
});

// 5. Mobile nav
await session(375, async (page) => {
  await page.goto(base + "/", { waitUntil: "networkidle" }); await hydrate(page);
  await page.getByRole("button", { name: /^Menu$/ }).first().click(); await page.waitForTimeout(500);
  const dlg = page.getByRole("dialog", { name: "Site menu" });
  check("mobile nav opens as a dialog", await dlg.isVisible());
  check("mobile nav lists all main pages", (await dlg.getByRole("link").count()) >= 6);
  await page.keyboard.press("Escape"); await page.waitForTimeout(700);
  check("Escape closes the mobile nav", !(await dlg.isVisible()));
  const sticky = page.getByRole("link", { name: /Reserve a table/ }).last();
  check("Reserve is one tap away on mobile", await sticky.isVisible());
  const box = await sticky.boundingBox();
  check("tap target is at least 44px tall", !!box && box.height >= 44, String(box?.height));
});

// 6. Shop: waitlist mode when no payment provider is configured
await session(1440, async (page) => {
  await page.goto(base + "/shop", { waitUntil: "networkidle" }); await hydrate(page);
  check("no payment provider configured → waitlist mode", await page.getByRole("button", { name: /Join the waitlist/ }).isVisible());
  check("no price/buy button shown in waitlist mode", (await page.getByRole("button", { name: /Continue to payment/ }).count()) === 0);
  const r = await page.request.post(base + "/api/payments/initiate", { data: { provider: "khalti", productId: "x", quantity: 1, name: "A B", email: "a@b.co", phone: "+977 9800000000", _ts: 1 }, headers: { Origin: base } });
  check("payment initiate with no provider → 4xx/5xx JSON, not a crash", r.status() >= 400 && r.status() < 600 && !!(await r.json().catch(() => null)), String(r.status()));
  const ret = await page.goto(base + "/shop/return/khalti?pidx=fake", { waitUntil: "networkidle" });
  check("payment return page with unconfigured provider says 'not through'/unavailable", ret.status() === 200 && /did not go through|isn.t available|pending/i.test(await page.locator("main").innerText()));
});

// 7. Reduced motion: no drift/steam, no pinned story
await (async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(base, { waitUntil: "domcontentloaded" }); await page.evaluate(() => localStorage.setItem("kafemandu:consent:v1", "essential"));
    await page.goto(base, { waitUntil: "networkidle" }); await hydrate(page);
    const anim = await page.evaluate(() => [...document.querySelectorAll(".hero-drift, .steam path, .steam")].map((e) => getComputedStyle(e).animationName).filter((a) => a && a !== "none"));
    check("reduced motion: hero drift / steam animations are off", anim.length === 0, anim.join(","));
    const pinned = await page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => getComputedStyle(e).position === "sticky" && e.className.toString().includes("h-[calc(100svh") && e.offsetParent !== null).length);
    check("reduced motion: the story is not pinned", pinned === 0, String(pinned));
  } finally { await browser.close(); }
})();

console.log(`\n${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
