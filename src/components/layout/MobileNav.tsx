"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { allNav } from "@/content/nav";
import { hoursSummary, outlets } from "@/content/outlets";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { useCity } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";
import { Wordmark } from "../ui/Wordmark";
import { CitySwitcher } from "./CitySwitcher";

/** Full-screen mobile navigation, built on a native <dialog> (focus trap, Esc to close, inert background). */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const { city } = useCity();
  const o = outlets[city];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.body.style.overflow = "hidden"; }
    if (!open) { if (d.open) d.close(); document.body.style.overflow = ""; }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the overlay after navigation
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-maroon px-3.5 font-semibold text-maroon"
      >
        <Menu size={20} aria-hidden="true" strokeWidth={1.75} />
        Menu
      </button>

      <dialog ref={ref} className="nav-dialog" aria-label="Site menu" onClose={() => setOpen(false)}>
        <div className="theme-maroon flex h-full flex-col overflow-y-auto bg-surface px-6 pb-8 pt-3 text-fg">
          <div className="flex h-[4.5rem] items-center justify-between">
            <Wordmark light asLink={false} />
            <button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-cream px-4 font-semibold text-cream">
              <X size={20} aria-hidden="true" strokeWidth={1.75} />
              Close
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-6 flex-1">
            <ol className="divide-y divide-cream/25 border-y border-cream/25">
              {allNav.map((n, i) => {
                const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
                return (
                  <li key={n.href}>
                    <Link href={n.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className="group flex min-h-14 items-baseline gap-4 py-3">
                      <span className="tabular w-7 text-base text-candle">{String(i + 1).padStart(2, "0")}</span>
                      <span className={cn("font-display text-[1.75rem] leading-tight", active && "underline decoration-candle decoration-2 underline-offset-8")}>{n.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="mt-8 space-y-5">
            <CitySwitcher variant="bar" label="Choose your city" />
            <p className="text-lg">
              <span className="font-semibold">{o.city}</span> · {hoursSummary(o)}
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/reserve" size="lg" onClick={() => setOpen(false)}>Reserve a table</ButtonLink>
              <ButtonLink href={`tel:${o.phoneTel}`} variant="secondary" size="lg" onClick={() => track("call_click", { outlet: city, place: "mobile-nav" })}>
                <Phone size={20} aria-hidden="true" strokeWidth={1.75} />
                <span className="tabular">{o.phone}</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
