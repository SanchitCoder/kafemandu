"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getConsent, setConsent, subscribeConsent } from "@/lib/consent";

/** Accessible, non-blocking cookie banner. Analytics (GA4 + Hotjar) load only after "Accept analytics". */
export function ConsentBanner() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => "pending" as const);
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setReady(true), 1500); return () => window.clearTimeout(t); }, []);
  if (consent !== null || !ready) return null;
  return (
    <div role="region" aria-label="Cookie choices" className="theme-dark fixed inset-x-3 bottom-3 z-50 rounded-3xl border border-line bg-surface p-5 text-fg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-md">
      <p className="font-display text-2xl text-accent">Cookies, your choice</p>
      <p className="mt-2 text-base">
        We remember your outlet choice. With your OK we would also use analytics (Google Analytics and Hotjar) to improve the site. See our{" "}
        <Link href="/legal/cookies" className="underline underline-offset-4">Cookie Policy</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={() => setConsent("all")}>Accept analytics</button>
        <button type="button" className="btn btn-secondary" onClick={() => setConsent("essential")}>Essential only</button>
      </div>
    </div>
  );
}
