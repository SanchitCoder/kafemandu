import { randomBytes } from "node:crypto";

/** Order ids are alphanumeric + hyphen (eSewa's rule): KAF-<qty>-<time36>-<rand>. */
export function newOrderId(quantity: number): string {
  return `KAF-${quantity}-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
}
export function parseOrderQuantity(orderId: string): number | null {
  const m = /^KAF-(\d{1,2})-[a-z0-9]+-[a-f0-9]{6}$/.exec(orderId);
  return m ? Number(m[1]) : null;
}
