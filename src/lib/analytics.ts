"use client";
import { getConsent } from "./consent";

export type AnalyticsEvent =
  | "reserve_submit" | "franchise_submit" | "career_submit" | "newsletter_submit" | "contact_submit"
  | "whatsapp_click" | "call_click" | "menu_view" | "directions_click" | "purchase" | "waitlist_join";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    hj?: (...args: unknown[]) => void;
    $crisp?: unknown[];
    CRISP_WEBSITE_ID?: string;
  }
}

/** Fire an analytics event. A strict no-op unless the visitor accepted analytics AND GA4 has loaded. */
export function track(event: AnalyticsEvent, params: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === "undefined" || getConsent() !== "all") return;
  window.gtag?.("event", event, params);
  window.hj?.("event", event);
}
