"use client";

import { CalendarDays, MessageCircle, MessagesSquare, Phone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { hoursSummary, outlets } from "@/content/outlets";
import { track } from "@/lib/analytics";
import { getConsent, subscribeConsent } from "@/lib/consent";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { useCity, useConfig } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";
import { CitySwitcher } from "./CitySwitcher";
import { loadCrisp, openCrispChat, warmCrisp } from "./crisp";

/**
 * ONE contact control (never two floating bubbles): opens a small menu — WhatsApp · Live chat · Call.
 * On mobile it lives in a bottom action bar next to "Reserve a table" so the three things guests want
 * most (reserve, call, message) are one tap away on every page.
 */
export function ActionDock() {
  const cfg = useConfig();
  const { city } = useCity();
  const o = outlets[city];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wa = cfg.whatsapp[city];

  // Warm Crisp on first interaction / idle — only for visitors who accepted analytics-level cookies; never blocks paint.
  useEffect(() => {
    if (!cfg.crispId) return;
    const warm = () => { if (getConsent() === "all") warmCrisp(cfg.crispId!); };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    const once = () => { events.forEach((e) => window.removeEventListener(e, once)); window.setTimeout(warm, 2500); };
    events.forEach((e) => window.addEventListener(e, once, { passive: true, once: true }));
    const unsub = subscribeConsent(warm);
    return () => { events.forEach((e) => window.removeEventListener(e, once)); unsub(); };
  }, [cfg.crispId]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigation
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      if (!panelRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const startChat = useCallback(async () => {
    if (!cfg.crispId) return;
    setChatLoading(true);
    try { await loadCrisp(cfg.crispId); openCrispChat(); setOpen(false); } finally { setChatLoading(false); }
  }, [cfg.crispId]);

  const onReserve = pathname === "/reserve";
  const row = "flex min-h-14 w-full items-center gap-4 rounded-xl px-4 py-2 text-left text-ink hover:bg-cream";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:inset-x-auto lg:bottom-6 lg:right-6">
      <div className="pointer-events-auto relative flex gap-2 border-t border-line bg-cream p-3 lg:border-0 lg:bg-transparent lg:p-0">
        {!onReserve && (
          <ButtonLink href="/reserve" className="flex-1 lg:hidden">
            <CalendarDays size={20} aria-hidden="true" strokeWidth={1.75} />
            Reserve a table
          </ButtonLink>
        )}
        <button
          ref={btnRef}
          type="button"
          aria-expanded={open}
          aria-controls="contact-menu"
          onClick={() => setOpen((v) => !v)}
          className="btn btn-dock"
        >
          {open ? <X size={20} aria-hidden="true" strokeWidth={1.75} /> : <MessageCircle size={20} aria-hidden="true" strokeWidth={1.75} />}
          Contact us
        </button>

        {open && (
          <div
            ref={panelRef}
            id="contact-menu"
            role="group"
            aria-label="Contact options"
            className="absolute bottom-full right-3 mb-3 w-[min(22.5rem,calc(100vw-1.5rem))] rounded-3xl border border-line bg-white p-3 text-ink shadow-[0_24px_60px_-20px_rgba(27,20,17,0.5)] lg:right-0"
          >
            <div className="px-3 pb-3 pt-2">
              <CitySwitcher label="Choose outlet for contact options" className="w-full [&>button]:flex-1" />
              <p className="mt-3 text-base text-umber">
                <span className="font-semibold text-ink">{o.city}</span> · {hoursSummary(o)}
              </p>
            </div>
            <ul className="space-y-1 border-t border-stone pt-2">
              {wa && (
                <li>
                  <a href={waLink(wa, generalMessage(o.city))} target="_blank" rel="noopener noreferrer" className={row} onClick={() => track("whatsapp_click", { outlet: city, place: "contact-menu" })}>
                    <MessageCircle size={22} className="text-maroon" aria-hidden="true" strokeWidth={1.75} />
                    <span><span className="block font-semibold">WhatsApp</span><span className="block text-base text-umber">Message {o.city} (opens in a new tab)</span></span>
                  </a>
                </li>
              )}
              {cfg.crispId && (
                <li>
                  <button type="button" className={row} onClick={startChat} disabled={chatLoading}>
                    <MessagesSquare size={22} className="text-maroon" aria-hidden="true" strokeWidth={1.75} />
                    <span><span className="block font-semibold">{chatLoading ? "Opening chat…" : "Live chat"}</span><span className="block text-base text-umber">Chat with the team here</span></span>
                  </button>
                </li>
              )}
              <li>
                <a href={`tel:${o.phoneTel}`} className={row} onClick={() => track("call_click", { outlet: city, place: "contact-menu" })}>
                  <Phone size={22} className="text-maroon" aria-hidden="true" strokeWidth={1.75} />
                  <span><span className="block font-semibold">Call</span><span className="tabular block text-base text-umber">{o.phone}</span></span>
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
