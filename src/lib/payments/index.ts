import { esewa } from "./esewa";
import { khalti } from "./khalti";
import { paypal, razorpay, stripe } from "./stubs";
import type { PaymentProvider, ProviderId } from "./types";

export const providers: Record<ProviderId, PaymentProvider> = { khalti, esewa, stripe, razorpay, paypal };

/** Providers that are really usable right now (Khalti/eSewa configured). Stubs never count. */
export const liveProviders = (): PaymentProvider[] => [khalti, esewa].filter((p) => p.enabled());
export type { ProviderId } from "./types";
