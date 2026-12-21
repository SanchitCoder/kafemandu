"use client";

import { useRef } from "react";
import { outletList, type OutletSlug } from "@/content/outlets";
import { cn } from "@/lib/cn";
import { useCity } from "@/providers/Providers";

/**
 * Kathmandu ⇄ Pokhara switcher. Shared global state: the choice carries into the header phone,
 * contact menu, outlet panels and the reservation form. Radiogroup semantics with arrow-key support.
 */
export function CitySwitcher({ variant = "default", className, label = "Choose your city", onChange }: { variant?: "default" | "bar" | "dark"; className?: string; label?: string; onChange?: (c: OutletSlug) => void }) {
  const { city, setCity } = useCity();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (slug: OutletSlug) => { setCity(slug); onChange?.(slug); };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = outletList.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (next >= 0) { e.preventDefault(); select(outletList[next].slug); refs.current[next]?.focus(); }
  };

  const wrap = { default: "border-line bg-white text-fg", bar: "border-cream/40 text-cream", dark: "border-line text-fg" }[variant];
  const active = { default: "bg-maroon text-white", bar: "bg-cream text-maroon-deep", dark: "bg-candle text-ink" }[variant];
  const idle = { default: "text-fg hover:bg-stone", bar: "text-cream hover:bg-white/10", dark: "text-fg hover:bg-white/10" }[variant];

  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-full border-2 p-0.5", wrap, className)}>
      {outletList.map((o, i) => {
        const on = o.slug === city;
        return (
          <button
            key={o.slug}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => select(o.slug)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn("min-h-11 rounded-full px-5 text-base font-semibold transition-colors", on ? active : idle)}
          >
            {o.city}
          </button>
        );
      })}
    </div>
  );
}
