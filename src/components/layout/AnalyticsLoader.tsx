"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getConsent, subscribeConsent } from "@/lib/consent";
import { useConfig } from "@/providers/Providers";

let loaded = false;

/** Loads GA4 + Hotjar ONLY after the visitor accepts analytics, and only when their IDs are configured. */
export function AnalyticsLoader() {
  const cfg = useConfig();
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);

  useEffect(() => {
    if (cfg.ga4Id) (window as unknown as Record<string, boolean>)[`ga-disable-${cfg.ga4Id}`] = consent !== "all";
    if (consent !== "all" || loaded) return;
    loaded = true;
    const run = () => {
      if (cfg.ga4Id) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer!.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", cfg.ga4Id, { anonymize_ip: true });
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4Id)}`;
        document.head.appendChild(s);
      }
      if (cfg.hotjarId) {
        const w = window as unknown as { hj: ((...a: unknown[]) => void) & { q?: unknown[] }; _hjSettings: unknown };
        w.hj = w.hj || function hj(...a: unknown[]) { (w.hj.q = w.hj.q || []).push(a); };
        w._hjSettings = { hjid: Number(cfg.hotjarId), hjsv: Number(cfg.hotjarSv) };
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://static.hotjar.com/c/hotjar-${encodeURIComponent(cfg.hotjarId)}.js?sv=${encodeURIComponent(cfg.hotjarSv)}`;
        document.head.appendChild(s);
      }
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
    if (idle) idle(run, { timeout: 4000 }); else window.setTimeout(run, 1500);
  }, [consent, cfg]);

  return null;
}
