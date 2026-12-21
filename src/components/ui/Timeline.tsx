import { getPublicConfig } from "@/lib/env";

/** Numbered process timeline: vertical on mobile, four columns on desktop. */
export function Timeline({ steps }: { steps: { title: string; body: string; todo?: boolean }[] }) {
  const review = getPublicConfig().showSampleBadge;
  return (
    <ol className="grid gap-10 lg:grid-cols-4 lg:gap-6">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-5 lg:block">
          {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-6 top-14 h-[calc(100%-1.5rem)] w-px bg-line lg:left-16 lg:top-6 lg:h-px lg:w-[calc(100%-4rem)]" />}
          <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full bg-maroon font-display text-2xl text-white ring-1 ring-candle/50">{i + 1}</span>
          <div className="lg:mt-6">
            <h3 className="font-display text-2xl text-fg">{s.title}</h3>
            <p className="mt-2 text-lg text-fg-muted">{s.body}</p>
            {review && s.todo && <p className="mt-2 inline-block rounded-full border border-dashed border-current px-3 text-base font-semibold text-accent">TODO: client to confirm</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
