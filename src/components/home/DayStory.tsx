"use client";

import { LazyMotion, m, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { dayStory } from "@/content/home";
import { cn } from "@/lib/cn";
import { ButtonLink } from "../ui/Button";
import { Arch } from "../ui/Photo";
import { Reveal } from "../ui/Reveal";

const periods = dayStory.periods;
const panelCount = periods.length + 1; // + final "Reserve" panel
const themeFor = (id: "morning" | "afternoon" | "evening") => (id === "evening" ? "theme-dark" : id === "afternoon" ? "theme-stone" : "");

/**
 * "A Day at Kafemandu": Morning → Afternoon → Evening → Reserve.
 *  • Desktop (≥1024px, motion allowed): native scroll is *mapped* to a horizontal track (sticky + translateX). No scroll hijacking.
 *  • Mobile / reduced motion: a plain stacked vertical list with quiet reveals. Both are in the DOM; CSS shows one.
 */
export function DayStory() {
  return (
    <section aria-labelledby="story-title">
      <div className="bg-surface text-fg paper py-20 lg:pb-14 lg:pt-28">
        <div className="container-page">
          <p className="eyebrow mb-4">{dayStory.eyebrow}</p>
          <h2 id="story-title" className="text-display-lg max-w-4xl text-accent">{dayStory.title}</h2>
          <p className="mt-6 max-w-xl text-xl text-fg-muted">Follow the day through one table: coffee and breakfast first, Pan-Asian small plates after.</p>
        </div>
      </div>
      <div className="story-pinned">
        <LazyMotion features={() => import("../motion/features").then((r) => r.default)}>
          <Pinned />
        </LazyMotion>
      </div>
      <div className="story-stacked"><Stacked /></div>
    </section>
  );
}

function Pinned() {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `${(-(panelCount - 1) / panelCount) * 100}%`]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIdx(Math.min(panelCount - 1, Math.round(v * (panelCount - 1)))));
  const labels = [...periods.map((p) => ({ numeral: p.numeral, label: p.label })), { numeral: dayStory.final.numeral, label: dayStory.final.label }];

  return (
    <div ref={ref} style={{ height: `${panelCount * 100}svh` }} className="relative">
      <div className="sticky top-[4.5rem] flex h-[calc(100svh-4.5rem)] flex-col overflow-hidden">
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <m.div style={{ x, width: `${panelCount * 100}%` }} className="flex h-full will-change-transform">
            {periods.map((p, i) => (
              <div key={p.id} className={cn("paper relative flex h-full items-center bg-surface text-fg", themeFor(p.id))} style={{ width: `${100 / panelCount}%` }}>
                <div className={cn("container-page grid w-full items-center gap-10 lg:grid-cols-12", i % 2 === 1 && "lg:[&>*:first-child]:order-2")}>
                  <div className="lg:col-span-5">
                    <p aria-hidden="true" className="font-display text-[8rem] leading-none text-accent/90 xl:text-[11rem]" style={{ fontVariationSettings: '"SOFT" 100' }}>{p.numeral}</p>
                    <p className="eyebrow mt-2">{p.label}</p>
                    <h3 className="text-display-md mt-3 text-fg">{p.line}</h3>
                    <p className="mt-5 max-w-md text-xl text-fg-muted">{p.body}</p>
                  </div>
                  <div className="lg:col-span-6 lg:col-start-7">
                    <Arch name={p.image} sizes="(min-width: 1024px) 34vw, 90vw" ratio="aspect-[4/5]" className="mx-auto h-[62svh] w-auto max-w-full" />
                  </div>
                </div>
              </div>
            ))}
            <div className="theme-maroon paper relative flex h-full items-center bg-surface text-fg" style={{ width: `${100 / panelCount}%` }}>
              <div className="container-page">
                <p aria-hidden="true" className="font-display text-[8rem] leading-none text-accent xl:text-[11rem]" style={{ fontVariationSettings: '"SOFT" 100' }}>{dayStory.final.numeral}</p>
                <h3 className="text-display-xl mt-2 max-w-4xl text-fg">{dayStory.final.line}</h3>
                <p className="mt-6 max-w-xl text-xl text-fg">{dayStory.final.body}</p>
                <div className="mt-10 flex flex-wrap gap-3">
                  <ButtonLink href="/reserve" size="lg">Reserve a table</ButtonLink>
                  <ButtonLink href="/menu" variant="secondary" size="lg">View menu</ButtonLink>
                </div>
              </div>
            </div>
          </m.div>
        </div>

        {/* Progress ruler (constant colours so it reads on every panel) */}
        <div className="theme-dark bg-surface text-fg">
          <div className="relative h-1 bg-line" aria-hidden="true">
            <m.div style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left bg-candle" />
          </div>
          <ol className="container-page flex items-center justify-between gap-4 py-3 text-base font-semibold lg:pr-[13rem]" aria-label="Progress through the day">
            {labels.map((l, i) => (
              <li key={l.label} aria-current={idx === i ? "step" : undefined} className={cn("flex items-baseline gap-2", idx === i ? "text-candle" : "text-fg/70")}>
                <span className="font-display text-lg" aria-hidden="true">{l.numeral}</span>
                {l.label}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Stacked() {
  return (
    <div>
      {periods.map((p, i) => (
        <article key={p.id} className={cn("paper bg-surface py-16 text-fg", themeFor(p.id))}>
          <div className="container-page grid items-center gap-10 md:grid-cols-2">
            <Reveal className={cn(i % 2 === 1 && "md:order-2")}>
              <p aria-hidden="true" className="font-display text-7xl leading-none text-accent">{p.numeral}</p>
              <p className="eyebrow mt-2">{p.label}</p>
              <h3 className="text-display-md mt-3">{p.line}</h3>
              <p className="mt-4 max-w-md text-xl text-fg-muted">{p.body}</p>
            </Reveal>
            <Reveal delay={120}>
              <Arch name={p.image} sizes="(min-width: 768px) 45vw, 90vw" ratio="aspect-[5/4] md:aspect-[4/5]" className="mx-auto w-full max-w-md" />
            </Reveal>
          </div>
        </article>
      ))}
      <article className="theme-maroon paper bg-surface py-20 text-fg">
        <Reveal className="container-page">
          <p aria-hidden="true" className="font-display text-7xl leading-none text-accent">{dayStory.final.numeral}</p>
          <h3 className="text-display-lg mt-2">{dayStory.final.line}</h3>
          <p className="mt-5 max-w-md text-xl">{dayStory.final.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/reserve" size="lg">Reserve a table</ButtonLink>
            <ButtonLink href="/menu" variant="secondary" size="lg">View menu</ButtonLink>
          </div>
        </Reveal>
      </article>
    </div>
  );
}
