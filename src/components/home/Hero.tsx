"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroParts } from "@/content/home";
import { img } from "@/content/images";
import { site, type DayPartId } from "@/content/site";
import { cn } from "@/lib/cn";
import { dayOrder, getDayPart } from "@/lib/time";
import { ButtonLink } from "../ui/Button";
import { Steam } from "../ui/Steam";

/** Backdrop arch colour per period (behind the photograph). */
const archBg: Record<DayPartId, string> = { morning: "bg-stone", afternoon: "bg-maroon", evening: "bg-maroon-deep" };

/**
 * Time-aware hero. The server renders Morning. After mount we read the time in Asia/Kathmandu and crossfade to the
 * running service. All three copy blocks share ONE grid cell (height = tallest) and all images share one frame,
 * so switching never shifts layout. Only opacity/transform animate; reduced motion removes drift + fades.
 */
export function Hero() {
  const [active, setActive] = useState<DayPartId>("morning");
  const [visited, setVisited] = useState<Set<DayPartId>>(() => new Set(["morning"]));
  const [auto, setAuto] = useState(false);
  const activeRef = useRef<DayPartId>("morning");
  const ready = useRef(new Set<DayPartId>(["morning"]));
  const pending = useRef<DayPartId | null>(null);
  const userChose = useRef(false);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const commit = useCallback((d: DayPartId) => { pending.current = null; activeRef.current = d; setActive(d); }, []);

  /** Switch to `d`, but only once its image has loaded (never a blank frame). */
  const request = useCallback((d: DayPartId, byUser: boolean) => {
    if (byUser) { userChose.current = true; setAuto(false); }
    if (d === activeRef.current) return;
    if (ready.current.has(d)) { commit(d); return; }
    pending.current = d;
    setVisited((v) => new Set(v).add(d));
    window.setTimeout(() => { if (pending.current === d) commit(d); }, 1200);
  }, [commit]);

  const onImageLoad = (d: DayPartId) => { ready.current.add(d); if (pending.current === d) commit(d); };

  useEffect(() => {
    const now = getDayPart();
    if (!userChose.current && now !== "morning") { setAuto(true); request(now, false); }
    // After first paint, warm the other two images so later toggles are instant.
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const warm = () => setVisited(new Set(dayOrder));
    const id = idle ? idle(warm, { timeout: 4000 }) : window.setTimeout(warm, 2500);
    return () => { if (!idle) window.clearTimeout(id as number); };
  }, [request]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = dayOrder.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    if (next >= 0) { e.preventDefault(); request(dayOrder[next], true); radios.current[next]?.focus(); }
  };

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Background layers crossfade by opacity (never animating colour) */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className={cn("absolute inset-0 bg-gradient-to-b from-white to-cream paper transition-opacity duration-[800ms] ease-quiet", active === "morning" ? "opacity-100" : "opacity-0")} />
        <div className={cn("absolute inset-0 bg-cream paper transition-opacity duration-[800ms] ease-quiet", active === "afternoon" ? "opacity-100" : "opacity-0")} />
        <div className={cn("theme-dark paper absolute inset-0 bg-ink transition-opacity duration-[800ms] ease-quiet", active === "evening" ? "opacity-100" : "opacity-0")} />
      </div>

      <h1 id="hero-title" className="sr-only">{site.name}: {site.tagline} A café and Pan-Asian restaurant in Kathmandu and Pokhara.</h1>

      <div className="container-page grid items-center gap-8 py-8 lg:grid-cols-12 lg:gap-6 lg:py-14">
        {/* Picture (first on mobile so the photograph is the first thing seen) */}
        <div className="relative lg:col-span-6 lg:order-2">
          <div aria-hidden="true" className="absolute -right-3 top-6 hidden h-full w-[88%] lg:block">
            {dayOrder.map((d) => (
              <div key={d} className={cn("absolute inset-0 rounded-t-[999px] transition-opacity duration-[800ms] ease-quiet", archBg[d], active === d ? "opacity-100" : "opacity-0")} />
            ))}
          </div>
          <div className="relative mx-auto aspect-[5/4] w-full overflow-hidden rounded-t-[999px] bg-stone lg:ml-auto lg:mr-6 lg:aspect-auto lg:h-[min(42rem,calc(100svh-12rem))] lg:max-w-[33rem]">
            {dayOrder.map((d) => {
              const p = heroParts[d];
              const i = img(p.image);
              const show = active === d;
              return (
                <div key={d} aria-hidden={!show} className={cn("absolute inset-0 transition-opacity duration-[800ms] ease-quiet", show ? "z-10 opacity-100" : "opacity-0")}>
                  {visited.has(d) && (
                    <div className={cn("absolute inset-0", show && "hero-drift")}>
                      <Image
                        src={i.src} alt={i.alt} fill quality={70}
                        priority={d === "morning"}
                        sizes="(min-width: 1024px) 33rem, 92vw"
                        className="object-cover" style={{ objectPosition: i.position }}
                        data-placeholder="true"
                        onLoad={() => onImageLoad(d)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
            <p className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-3 bg-ink/80 px-5 py-3 text-base font-semibold text-cream">
              <span>{heroParts[active].note}</span>
              <span aria-hidden="true">·</span>
              <span>Kathmandu &amp; Pokhara</span>
            </p>
          </div>
        </div>

        {/* Words */}
        <div className="lg:col-span-6 lg:order-1 lg:pr-6">
          <div className="grid">
            {dayOrder.map((d) => {
              const p = heroParts[d];
              const show = active === d;
              return (
                <div
                  key={d}
                  data-day={d}
                  aria-hidden={!show}
                  inert={!show}
                  className={cn("col-start-1 row-start-1 text-fg transition-opacity duration-[600ms] ease-quiet", d === "evening" && "theme-dark", show ? "opacity-100" : "pointer-events-none opacity-0")}
                >
                  <div className="flex items-center gap-4">
                    <p className="eyebrow">{p.eyebrow}</p>
                    {d === "morning" && <Steam className="text-accent" />}
                  </div>
                  <p className="mt-5 font-display text-display-xl text-accent" style={{ fontVariationSettings: '"SOFT" 70' }}>{p.title}</p>
                  <p className="mt-6 max-w-xl text-xl text-fg">{p.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-9 flex flex-wrap gap-3" data-day={active}>
            <ButtonLink href="/reserve" size="lg">Reserve a table</ButtonLink>
            <ButtonLink href="/menu" variant="secondary" size="lg">View menu</ButtonLink>
          </div>

          <div className="mt-9" data-day={active}>
            <p id="day-toggle-label" className="mb-2 text-base font-semibold text-fg-muted">Time of day</p>
            <div role="radiogroup" aria-labelledby="day-toggle-label" className="inline-flex rounded-full border-2 border-line p-0.5">
              {dayOrder.map((d, i) => {
                const on = active === d;
                return (
                  <button
                    key={d}
                    ref={(el) => { radios.current[i] = el; }}
                    type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1}
                    onClick={() => request(d, true)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={cn("min-h-11 rounded-full px-4 text-base font-semibold sm:px-6", on ? "bg-maroon text-white" : "text-fg hover:bg-fg/10", on && d === "evening" && "ring-1 ring-candle")}
                  >
                    {site.dayParts[d].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-base text-fg-muted" aria-live="polite">
              {auto ? `Matched to the time in Kathmandu right now.` : `${site.dayParts[active].short}.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
