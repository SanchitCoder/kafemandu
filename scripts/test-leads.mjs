/**
 * End-to-end test of POST /api/lead: valid / invalid / spam / CV upload / rate limit, with the delivery
 * integration both CONFIGURED (a local mock webhook) and MISSING (must return a graceful 503, never crash).
 * Needs a production build first:  npm run build   then   node scripts/test-leads.mjs
 * It starts (and stops) its own servers on ports 3201/3202 and a mock webhook on 3999.
 */
import http from "node:http";
import { spawn } from "node:child_process";

const received = [];
const hook = http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { try { received.push(JSON.parse(b)); } catch { received.push({ raw: b.slice(0, 80) }); } res.end("ok"); });
}).listen(3999);

const start = (port, env) => {
  const p = spawn("npx", ["next", "start", "-p", String(port)], { env: { ...process.env, ...env }, stdio: "ignore" });
  return p;
};
const wait = async (port) => { for (let i = 0; i < 60; i++) { try { const r = await fetch(`http://localhost:${port}/`); if (r.ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); } throw new Error("server did not start " + port); };

const clean = { LEAD_WEBHOOK_URL: "", HUBSPOT_PORTAL_ID: "", ZOHO_CRM_URL: "", RESEND_API_KEY: "" };
const withHook = start(3201, { ...clean, LEAD_WEBHOOK_URL: "http://localhost:3999/hook" });
const noHook = start(3202, clean);
let fails = 0, n = 0;
const check = (name, ok, extra = "") => { n++; if (!ok) fails++; console.log(`${ok ? "✓" : "✗"} ${name}${extra ? "  " + extra : ""}`); };

try {
  await Promise.all([wait(3201), wait(3202)]);
  const tomorrow = new Date(Date.now() + 5.75 * 3600e3 + 864e5).toISOString().slice(0, 10);
  const old = Date.now() - 10_000;
  let ip = 10;
  const post = async (port, body, { form, headers = {}, ipv } = {}) => {
    const r = await fetch(`http://localhost:${port}/api/lead`, {
      method: "POST",
      headers: { ...(form ? {} : { "Content-Type": "application/json" }), "x-forwarded-for": `203.0.113.${ipv ?? ip++}`, Origin: `http://localhost:${port}`, ...headers },
      body: form ?? JSON.stringify(body),
    });
    return { status: r.status, json: await r.json().catch(() => ({})) };
  };
  const reservation = { type: "reservation", outlet: "pokhara", date: tomorrow, time: "12:00", partySize: 4, name: "Test Guest", phone: "+977 9800000000", email: "guest@example.com", consent: true, _ts: old };

  let r = await post(3201, reservation);
  check("reservation valid → 200 and forwarded to webhook", r.status === 200 && r.json.ok && received.some((e) => JSON.stringify(e).includes("Test Guest")), JSON.stringify(r.json));
  r = await post(3201, { ...reservation, time: "23:30" });
  check("reservation outside opening hours → 422 on time", r.status === 422 && !!r.json.errors?.time);
  r = await post(3201, { ...reservation, date: "2020-01-01" });
  check("reservation in the past → 422 on date", r.status === 422 && !!r.json.errors?.date);
  r = await post(3201, { ...reservation, partySize: 40 });
  check("party size over the limit → 422", r.status === 422 && !!r.json.errors?.partySize);
  r = await post(3201, { ...reservation, email: "nope", phone: "x", consent: false });
  check("invalid email/phone/consent → 422 with field errors", r.status === 422 && !!r.json.errors?.email && !!r.json.errors?.phone && !!r.json.errors?.consent, Object.keys(r.json.errors ?? {}).join(","));
  const before = received.length;
  r = await post(3201, { ...reservation, website: "http://spam.example" });
  check("honeypot filled → silent 200, NOT forwarded", r.status === 200 && received.length === before);
  r = await post(3201, { ...reservation, _ts: Date.now() });
  check("submitted instantly (timing trap) → silent 200, NOT forwarded", r.status === 200 && received.length === before);
  r = await post(3201, reservation, { headers: { Origin: "https://evil.example" } });
  check("cross-origin → 403", r.status === 403);
  r = await post(3201, { type: "nonsense", _ts: old });
  check("unknown lead type → 422", r.status === 422);

  const franchise = { type: "franchise", name: "Test Investor", phone: "+977 9800000001", email: "inv@example.com", location: "Chitwan", profession: "Banker", investment: "TBD", property: "yes", timeline: "6-12 months", consent: true, _ts: old };
  r = await post(3201, franchise);
  const fr = received.find((e) => JSON.stringify(e).includes("Test Investor"));
  check("franchise valid → 200, tagged franchise + high priority", r.status === 200 && /franchise/.test(JSON.stringify(fr)) && /high/.test(JSON.stringify(fr)));
  r = await post(3201, { type: "newsletter", email: "news@example.com", consent: true, _ts: old });
  check("newsletter valid → 200", r.status === 200);
  r = await post(3201, { type: "contact", topic: "general", name: "Test", email: "c@example.com", message: "Hello there", consent: true, _ts: old });
  check("contact valid → 200", r.status === 200);
  r = await post(3201, { type: "waitlist", productId: "house-coffee", email: "w@example.com", consent: true, _ts: old });
  check("waitlist valid → 200", r.status === 200);

  // CV upload
  const cvForm = (bytes, name, extra = {}) => { const f = new FormData(); const fields = { type: "career", roleId: "barista", name: "Test Candidate", phone: "+977 9800000002", email: "cv@example.com", consent: "true", _ts: String(old), ...extra }; for (const [k, v] of Object.entries(fields)) f.append(k, v); f.append("cv", new Blob([bytes]), name); return f; };
  r = await post(3201, null, { form: cvForm(Buffer.from("%PDF-1.4\n%test"), "cv.pdf") });
  check("career + valid PDF → 200", r.status === 200 && r.json.ok, JSON.stringify(r.json));
  check("CV forwarded as an attachment", received.some((e) => JSON.stringify(e).includes("Test Candidate") && /cv\.pdf/.test(JSON.stringify(e))));
  r = await post(3201, null, { form: cvForm(Buffer.from("MZ\x90\x00 not a pdf"), "cv.pdf") });
  check("renamed non-PDF (bad magic bytes) → 422", r.status === 422 && !!r.json.errors?.cv);
  r = await post(3201, null, { form: cvForm(Buffer.from("%PDF-1.4"), "cv.exe") });
  check("wrong extension → 422", r.status === 422 && !!r.json.errors?.cv);
  r = await post(3201, null, { form: cvForm(Buffer.concat([Buffer.from("%PDF-1.4"), Buffer.alloc(5 * 1024 * 1024 + 10)]), "big.pdf") });
  check("CV over 5 MB → rejected (413 or 422)", r.status === 413 || r.status === 422, String(r.status));

  // rate limit (same IP)
  let limited = 0;
  for (let i = 0; i < 12; i++) { const x = await post(3201, { type: "newsletter", email: `r${i}@example.com`, consent: true, _ts: old }, { ipv: 250 }); if (x.status === 429) limited++; }
  check("rate limit: burst from one IP gets 429s", limited >= 3, `${limited} of 12 limited`);

  // integration missing
  r = await post(3202, reservation);
  check("NO delivery configured → graceful 503 'unconfigured' (no crash)", r.status === 503 && r.json.code === "unconfigured", JSON.stringify(r.json));
  r = await post(3202, { ...reservation, name: "" });
  check("validation still works with nothing configured", r.status === 422);
  const home = await fetch("http://localhost:3202/");
  check("site still serves with all integration env vars missing", home.status === 200);
} catch (e) { fails++; console.error("test error:", e); }
finally { withHook.kill(); noHook.kill(); hook.close(); }
console.log(`\n${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
