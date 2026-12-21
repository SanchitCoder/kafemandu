import type { PaymentProvider, ProviderId } from "./types";

/**
 * Stripe / Razorpay / PayPal are NOT implemented. Razorpay targets Indian merchants; Stripe and PayPal merchant
 * accounts are not standard for Nepal-based businesses. These stubs exist so the adapter interface is proven
 * and a provider can be added later: set ENABLE_<NAME>=true and implement initiate()/verify().
 */
const stub = (id: ProviderId, label: string, flag: string): PaymentProvider => ({
  id,
  label,
  enabled: () => process.env[flag] === "true",
  async initiate() { throw new Error(`${label} adapter is a stub — not implemented.`); },
  async verify() { return { status: "failed", detail: `${label} adapter is a stub — not implemented.` }; },
});

export const stripe = stub("stripe", "Stripe", "ENABLE_STRIPE");
export const razorpay = stub("razorpay", "Razorpay", "ENABLE_RAZORPAY");
export const paypal = stub("paypal", "PayPal", "ENABLE_PAYPAL");
