"use client";

import { Leaf } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { menuCategories, type MenuCategoryId } from "@/content/menu";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

const dayLabel = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" } as const;

export interface MenuMeta { id: string; category: MenuCategoryId; vegetarian: boolean; spice: 0 | 1 | 2 | 3 }

const spiceOptions = [
  { value: "3", label: "Any heat" },
  { value: "0", label: "Not spicy" },
  { value: "1", label: "Up to gentle heat" },
  { value: "2", label: "Up to medium heat" },
];

/**
 * Menu tabs in day order + filters. The server renders every panel (indexable, works without JS);
 * the client only decides which panel and which plates are visible.
 */
export function MenuExplorer({ items, plates }: { items: MenuMeta[]; plates: Record<string, ReactNode> }) {
  const [active, setActive] = useState<MenuCategoryId>("drinks");
  const [veg, setVeg] = useState(false);
  const [maxSpice, setMaxSpice] = useState(3);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = useCallback((id: MenuCategoryId, focus = false) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    track("menu_view", { category: id });
    if (focus) tabRefs.current[menuCategories.findIndex((c) => c.id === id)]?.focus();
  }, []);

  // Deep link: /menu#dinner
  useEffect(() => {
    const h = window.location.hash.slice(1) as MenuCategoryId;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the URL hash after mount (SSR has none)
    if (menuCategories.some((c) => c.id === h)) setActive(h);
    track("menu_view", { category: menuCategories.some((c) => c.id === h) ? h : "drinks" });
    // Links such as /menu#dinner clicked while already on the menu page.
    const onHash = () => {
      const id = window.location.hash.slice(1) as MenuCategoryId;
      if (menuCategories.some((c) => c.id === id)) setActive(id);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const visible = useMemo(() => {
    const ok = (m: MenuMeta) => (!veg || !site.menuFields.vegetarian || m.vegetarian) && (!site.menuFields.spice || m.spice <= maxSpice);
    return new Set(items.filter(ok).map((m) => m.id));
  }, [items, veg, maxSpice]);
  const count = items.filter((m) => m.category === active && visible.has(m.id)).length;
  const hasFilters = site.menuFields.vegetarian || site.menuFields.spice;
  const filtered = veg || maxSpice < 3;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = menuCategories.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next >= 0) { e.preventDefault(); select(menuCategories[next].id, true); }
  };

  const cat = menuCategories.find((c) => c.id === active)!;

  return (
    <div data-day={cat.dayPart} className="paper bg-surface text-fg">
      <div className="sticky top-[4.5rem] z-30 border-b border-line bg-surface">
        <div className="container-page">
          <div role="tablist" aria-label="Menu sections, in the order of the day" className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
            {menuCategories.map((c, i) => {
              const on = c.id === active;
              return (
                <button
                  key={c.id}
                  ref={(el) => { tabRefs.current[i] = el; }}
                  role="tab" id={`tab-${c.id}`} aria-selected={on} aria-controls={`panel-${c.id}`} tabIndex={on ? 0 : -1}
                  onClick={() => select(c.id)} onKeyDown={(e) => onKey(e, i)}
                  className={cn("group relative shrink-0 border-b-4 px-4 py-3 text-left sm:px-7", on ? "border-accent text-accent" : "border-transparent text-fg hover:border-line")}
                >
                  <span className="block text-base font-semibold uppercase tracking-[0.12em] text-fg-muted">{dayLabel[c.dayPart]}</span>
                  <span className="block font-display text-xl sm:text-2xl">{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-page py-12 lg:py-16">
        {hasFilters && (
          <div className="mb-10 flex flex-wrap items-end gap-x-8 gap-y-4" role="group" aria-label="Filter the menu">
            {site.menuFields.vegetarian && (
              <button type="button" aria-pressed={veg} onClick={() => setVeg((v) => !v)} className={cn("inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-5 font-semibold", veg ? "border-accent bg-accent text-on-accent" : "border-fg text-fg hover:bg-fg/10")}>
                <Leaf size={20} aria-hidden="true" strokeWidth={1.75} />
                Vegetarian only
              </button>
            )}
            {site.menuFields.spice && (
              <div>
                <label htmlFor="spice" className="mb-1 block text-base font-semibold text-fg-muted">Spice level</label>
                <select id="spice" value={String(maxSpice)} onChange={(e) => setMaxSpice(Number(e.target.value))} className="min-h-12 rounded-xl border-2 border-fg bg-white px-4 text-[1.0625rem] text-ink">
                  {spiceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            )}
            {filtered && <button type="button" className="link-underline min-h-12" onClick={() => { setVeg(false); setMaxSpice(3); }}>Clear filters</button>}
            <p className="ml-auto text-base text-fg-muted" role="status" aria-live="polite">{count} {count === 1 ? "plate" : "plates"} shown</p>
          </div>
        )}

        {menuCategories.map((c) => {
          const on = c.id === active;
          return (
            <div key={c.id} role="tabpanel" id={`panel-${c.id}`} aria-labelledby={`tab-${c.id}`} hidden={!on} tabIndex={0} className={cn(on && "panel-in")}>
              <h2 className="sr-only">{c.label}</h2>
              <p className="mb-10 max-w-2xl text-xl text-fg-muted">{c.intro}</p>
              <ul className="grid grid-cols-1 gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.filter((m) => m.category === c.id).map((m) => (
                  <li key={m.id} hidden={!visible.has(m.id)}>{plates[m.id]}</li>
                ))}
              </ul>
              {on && count === 0 && (
                <div className="mt-6 rounded-3xl border border-line p-8 text-center">
                  <p className="font-display text-2xl">No plates match those filters.</p>
                  <button type="button" className="btn mt-5" onClick={() => { setVeg(false); setMaxSpice(3); }}>Clear filters</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
