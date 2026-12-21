"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function PurchaseTracker({ value, orderId }: { value?: number; orderId?: string }) {
  useEffect(() => { track("purchase", { value, currency: "NPR", transaction_id: orderId }); }, [value, orderId]);
  return null;
}
