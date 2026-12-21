/**
 * Public (browser-safe) configuration, assembled on the SERVER from environment variables and passed
 * to client components through <ConfigProvider>. Missing variables simply disable the feature.
 */
import type { OutletSlug } from "@/content/outlets";

export interface PublicConfig {
  whatsapp: Record<OutletSlug, string | null>;
  ga4Id: string | null;
  hotjarId: string | null;
  hotjarSv: string;
  crispId: string | null;
  mapsKey: string | null;
  showSampleBadge: boolean;
  /** Which payment providers are configured (never the keys). */
  payments: { khalti: boolean; esewa: boolean; any: boolean };
}

const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : null);
const digits = (v: string | undefined) => {
  const d = (v ?? "").replace(/\D/g, "");
  return d.length >= 8 ? d : null;
};

export function getPublicConfig(): PublicConfig {
  const khalti = !!clean(process.env.KHALTI_SECRET_KEY);
  const esewa = !!clean(process.env.ESEWA_PRODUCT_CODE) && !!clean(process.env.ESEWA_SECRET_KEY);
  return {
    whatsapp: { kathmandu: digits(process.env.WHATSAPP_KATHMANDU), pokhara: digits(process.env.WHATSAPP_POKHARA) },
    ga4Id: clean(process.env.NEXT_PUBLIC_GA4_ID),
    hotjarId: clean(process.env.NEXT_PUBLIC_HOTJAR_ID),
    hotjarSv: clean(process.env.NEXT_PUBLIC_HOTJAR_SV) ?? "6",
    crispId: clean(process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID),
    mapsKey: clean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY),
    showSampleBadge: process.env.NEXT_PUBLIC_SHOW_SAMPLE_BADGE === "true",
    payments: { khalti, esewa, any: khalti || esewa },
  };
}

/** Server-only helpers */
export const serverEnv = {
  webhookUrl: () => clean(process.env.LEAD_WEBHOOK_URL),
  webhookSecret: () => clean(process.env.LEAD_WEBHOOK_SECRET),
  resendKey: () => clean(process.env.RESEND_API_KEY),
  resendFrom: () => clean(process.env.RESEND_FROM) ?? "Kafemandu Website <onboarding@resend.dev>",
  notifyEmail: () => (clean(process.env.LEAD_NOTIFY_EMAIL) ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  hubspotPortal: () => clean(process.env.HUBSPOT_PORTAL_ID),
  zoho: () => {
    const id = clean(process.env.ZOHO_CLIENT_ID);
    const secret = clean(process.env.ZOHO_CLIENT_SECRET);
    const refresh = clean(process.env.ZOHO_REFRESH_TOKEN);
    if (!id || !secret || !refresh) return null;
    return {
      id, secret, refresh,
      accounts: clean(process.env.ZOHO_ACCOUNTS_URL) ?? "https://accounts.zoho.com",
      api: clean(process.env.ZOHO_API_URL) ?? "https://www.zohoapis.com",
    };
  },
  upstash: () => {
    const url = clean(process.env.UPSTASH_REDIS_REST_URL);
    const token = clean(process.env.UPSTASH_REDIS_REST_TOKEN);
    return url && token ? { url, token } : null;
  },
};
