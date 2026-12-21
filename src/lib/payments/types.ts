export type ProviderId = "khalti" | "esewa" | "stripe" | "razorpay" | "paypal";

export interface OrderInput {
  orderId: string;
  /** Whole NPR, computed on the server from the product catalogue. */
  amountNpr: number;
  productName: string;
  customer: { name: string; email: string; phone: string };
  siteUrl: string;
}

export type InitiateResult =
  | { kind: "redirect"; url: string }
  | { kind: "form"; action: string; fields: Record<string, string> };

export interface VerifyResult {
  status: "paid" | "pending" | "failed";
  reference?: string;
  amountNpr?: number;
  orderId?: string;
  detail?: string;
}

/** Provider-agnostic adapter. Verification is ALWAYS server-side; the browser callback is never trusted. */
export interface PaymentProvider {
  id: ProviderId;
  label: string;
  enabled(): boolean;
  initiate(order: OrderInput): Promise<InitiateResult>;
  verify(params: Record<string, string>): Promise<VerifyResult>;
}
