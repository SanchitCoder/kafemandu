import type { PaymentProvider } from "./types";
import { parseOrderQuantity } from "./order";
import { launchProduct } from "@/content/product";

/** Khalti ePayment (web checkout). Docs: https://docs.khalti.com/khalti-epayment/ */
const base = () => (process.env.KHALTI_ENV === "live" ? "https://khalti.com" : "https://dev.khalti.com");
const key = () => process.env.KHALTI_SECRET_KEY?.trim();

export const khalti: PaymentProvider = {
  id: "khalti",
  label: "Khalti",
  enabled: () => !!key(),
  async initiate(o) {
    const res = await fetch(`${base()}/api/v2/epayment/initiate/`, {
      method: "POST",
      headers: { Authorization: `key ${key()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        return_url: `${o.siteUrl}/shop/return/khalti`,
        website_url: o.siteUrl,
        amount: o.amountNpr * 100, // Khalti works in paisa
        purchase_order_id: o.orderId,
        purchase_order_name: o.productName,
        customer_info: { name: o.customer.name, email: o.customer.email, phone: o.customer.phone },
      }),
      signal: AbortSignal.timeout(10000),
    });
    const j = (await res.json()) as { payment_url?: string; detail?: string };
    if (!res.ok || !j.payment_url) throw new Error(`Khalti initiate failed (${res.status}) ${j.detail ?? ""}`);
    return { kind: "redirect", url: j.payment_url };
  },
  async verify(params) {
    const pidx = params.pidx;
    if (!pidx) return { status: "failed", detail: "Missing payment reference." };
    // Server-to-server lookup — the only source of truth.
    const res = await fetch(`${base()}/api/v2/epayment/lookup/`, {
      method: "POST",
      headers: { Authorization: `key ${key()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ pidx }),
      signal: AbortSignal.timeout(10000),
    });
    const j = (await res.json()) as { status?: string; total_amount?: number; transaction_id?: string };
    if (!res.ok) return { status: "failed", detail: `Lookup failed (${res.status}).` };
    const orderId = params.purchase_order_id;
    const qty = orderId ? parseOrderQuantity(orderId) : null;
    const expected = qty && launchProduct.price ? launchProduct.price * qty * 100 : null;
    if (j.status === "Completed") {
      if (expected !== null && j.total_amount !== expected) return { status: "failed", detail: "Amount mismatch." };
      return { status: "paid", reference: j.transaction_id ?? pidx, amountNpr: (j.total_amount ?? 0) / 100, orderId };
    }
    if (j.status === "Pending" || j.status === "Initiated") return { status: "pending", orderId };
    return { status: "failed", detail: j.status, orderId };
  },
};
