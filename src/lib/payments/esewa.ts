import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentProvider } from "./types";
import { parseOrderQuantity } from "./order";
import { launchProduct } from "@/content/product";

/**
 * eSewa ePay v2 (HMAC-signed form POST). Docs: https://developer.esewa.com.np/pages/Epay
 * Sandbox: product code EPAYTEST. Use the test secret from eSewa's docs while in sandbox.
 */
const live = () => process.env.ESEWA_ENV === "live";
const code = () => process.env.ESEWA_PRODUCT_CODE?.trim();
const secret = () => process.env.ESEWA_SECRET_KEY?.trim();

const sign = (message: string) => createHmac("sha256", secret()!).update(message).digest("base64");
const FIELDS = "total_amount,transaction_uuid,product_code";

export const esewa: PaymentProvider = {
  id: "esewa",
  label: "eSewa",
  enabled: () => !!code() && !!secret(),
  async initiate(o) {
    const total = String(o.amountNpr);
    const message = `total_amount=${total},transaction_uuid=${o.orderId},product_code=${code()}`;
    return {
      kind: "form",
      action: live() ? "https://epay.esewa.com.np/api/epay/main/v2/form" : "https://rc-epay.esewa.com.np/api/epay/main/v2/form",
      fields: {
        amount: total, tax_amount: "0", total_amount: total,
        transaction_uuid: o.orderId, product_code: code()!,
        product_service_charge: "0", product_delivery_charge: "0",
        success_url: `${o.siteUrl}/shop/return/esewa`,
        failure_url: `${o.siteUrl}/shop/return/esewa?failed=1`,
        signed_field_names: FIELDS,
        signature: sign(message),
      },
    };
  },
  async verify(params) {
    if (params.failed) return { status: "failed", detail: "Payment was cancelled or failed." };
    if (!params.data) return { status: "failed", detail: "Missing payment data." };
    let d: Record<string, string>;
    try { d = JSON.parse(Buffer.from(params.data, "base64").toString("utf8")); } catch { return { status: "failed", detail: "Unreadable payment data." }; }

    // 1. Verify the callback signature with our secret.
    const names = (d.signed_field_names ?? "").split(",");
    const message = names.map((n) => `${n}=${d[n]}`).join(",");
    const a = Buffer.from(sign(message));
    const b = Buffer.from(String(d.signature ?? ""));
    if (a.length !== b.length || !timingSafeEqual(a, b)) return { status: "failed", detail: "Signature check failed." };
    if (d.product_code !== code()) return { status: "failed", detail: "Product code mismatch." };

    // 2. Confirm with eSewa's status API (never trust the redirect alone).
    const total = String(d.total_amount).replace(/,/g, "");
    const url = `${live() ? "https://epay.esewa.com.np" : "https://rc.esewa.com.np"}/api/epay/transaction/status/?product_code=${encodeURIComponent(d.product_code)}&total_amount=${encodeURIComponent(total)}&transaction_uuid=${encodeURIComponent(d.transaction_uuid)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    const j = (await res.json()) as { status?: string; ref_id?: string };
    const qty = parseOrderQuantity(d.transaction_uuid);
    const expected = qty && launchProduct.price ? launchProduct.price * qty : null;
    if (j.status === "COMPLETE") {
      if (expected !== null && Number(total) !== expected) return { status: "failed", detail: "Amount mismatch." };
      return { status: "paid", reference: j.ref_id ?? d.transaction_code, amountNpr: Number(total), orderId: d.transaction_uuid };
    }
    if (j.status === "PENDING" || j.status === "AMBIGUOUS") return { status: "pending", orderId: d.transaction_uuid };
    return { status: "failed", detail: j.status, orderId: d.transaction_uuid };
  },
};
