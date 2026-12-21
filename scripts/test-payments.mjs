/**
 * Payment adapter checks, in SANDBOX mode, against a production build started by this script (port 3203).
 *  - eSewa: uses eSewa's publicly documented sandbox merchant (EPAYTEST) → the signed form must verify locally,
 *    the amount must be computed by the SERVER (client-sent prices are ignored), forged callbacks must be rejected.
 *  - Khalti: with a fake key the provider rejects the request → we must answer with a clean JSON error, never a crash.
 *  - With no provider configured the API answers "waitlist_only" (409).
 * Needs `npm run build` first.
 */
import { createHmac } from "node:crypto";
import { spawn } from "node:child_process";

const SECRET = "8gBm/:&EnhH.1/q"; // eSewa sandbox secret from their public developer docs
let fails = 0, n = 0;
const check = (name, ok, extra = "") => { n++; if (!ok) fails++; console.log(`${ok ? "✓" : "✗"} ${name}${extra ? "  " + extra : ""}`); };
const wait = async (port) => { for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${port}/`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 500)); } throw new Error("no server"); };
const run = (port, env) => spawn("npx", ["next", "start", "-p", String(port)], { env: { ...process.env, ...env }, stdio: "ignore" });

const withEsewa = run(3203, { ESEWA_PRODUCT_CODE: "EPAYTEST", ESEWA_SECRET_KEY: SECRET, KHALTI_SECRET_KEY: "fake_key_for_test" });
const none = run(3204, { ESEWA_PRODUCT_CODE: "", ESEWA_SECRET_KEY: "", KHALTI_SECRET_KEY: "" });
try {
  await Promise.all([wait(3203), wait(3204)]);
  let ip = 1;
  const post = (port, data) => fetch(`http://localhost:${port}/api/payments/initiate`, { method: "POST", headers: { "Content-Type": "application/json", Origin: `http://localhost:${port}`, "x-forwarded-for": `198.51.100.${ip++}` }, body: JSON.stringify(data) }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => ({})) }));
  const cust = { name: "Test Buyer", email: "buyer@example.com", phone: "+977 9800000000", productId: "house-coffee-250" };

  let r = await post(3203, { ...cust, provider: "esewa", quantity: 2, price: 1, amount: 1, total_amount: 1 });
  const f = r.json.fields ?? {};
  check("eSewa initiate → signed form to the sandbox host", r.status === 200 && r.json.kind === "form" && /rc-epay\.esewa\.com\.np/.test(r.json.action), r.json.action);
  check("amount is computed by the server (2 × price), client-sent prices ignored", f.total_amount === "2400", `total_amount=${f.total_amount}`);
  const expectSig = createHmac("sha256", SECRET).update(`total_amount=${f.total_amount},transaction_uuid=${f.transaction_uuid},product_code=EPAYTEST`).digest("base64");
  check("form signature verifies (HMAC-SHA256)", f.signature === expectSig);
  check("success/failure URLs point back to /shop/return/esewa", /\/shop\/return\/esewa/.test(f.success_url) && /failed=1/.test(f.failure_url));
  check("order id encodes quantity, no secret leaked", /^KAF-2-/.test(f.transaction_uuid) && !JSON.stringify(r.json).includes(SECRET));

  r = await post(3203, { ...cust, provider: "esewa", quantity: 1, productId: "something-else" });
  check("unknown product → rejected", r.status === 409);
  r = await post(3203, { ...cust, provider: "esewa", quantity: 99 });
  check("quantity out of range → 422", r.status === 422);

  // forged eSewa callback: valid-looking JSON with a wrong signature
  const forged = Buffer.from(JSON.stringify({ transaction_code: "X", status: "COMPLETE", total_amount: "1.0", transaction_uuid: "KAF-1-x-y", product_code: "EPAYTEST", signed_field_names: "transaction_code,status,total_amount,transaction_uuid,product_code,signed_field_names", signature: "forged" })).toString("base64");
  const page = await (await fetch(`http://localhost:3203/shop/return/esewa?data=${encodeURIComponent(forged)}`)).text();
  check("forged eSewa callback is NOT treated as paid", /did not go through/.test(page) && !/Payment received/.test(page));
  const page2 = await (await fetch(`http://localhost:3203/shop/return/khalti?pidx=fake&status=Completed&transaction_id=abc&purchase_order_id=KAF-1-x-y&total_amount=120000`)).text();
  check("fake Khalti redirect (client-claimed 'Completed') is NOT treated as paid", !/Payment received/.test(page2));

  r = await post(3203, { ...cust, provider: "khalti", quantity: 1 });
  check("Khalti with a rejected key → clean JSON error (no crash)", r.status === 502 && r.json.code === "provider_error", `${r.status} ${r.json.code}`);
  const up = await fetch("http://localhost:3203/");
  check("server still healthy afterwards", up.status === 200);

  r = await post(3204, { ...cust, provider: "esewa", quantity: 1 });
  check("no provider configured → 409 waitlist_only", r.status === 409 && r.json.code === "waitlist_only");
} catch (e) { fails++; console.error(e); }
finally { withEsewa.kill(); none.kill(); }
console.log(`\n${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
