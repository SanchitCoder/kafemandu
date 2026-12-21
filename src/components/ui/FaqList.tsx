import { Plus } from "lucide-react";
import { getPublicConfig } from "@/lib/env";

/** FAQ built on native <details>/<summary>: keyboard and screen-reader friendly, no JS needed. */
export function FaqList({ items }: { items: { q: string; a: string | null }[] }) {
  const review = getPublicConfig().showSampleBadge;
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group py-1">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 font-display text-2xl text-fg [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus size={24} aria-hidden="true" strokeWidth={1.75} className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
          </summary>
          <div className="max-w-3xl pb-6 text-lg text-fg-muted">
            {f.a ? (
              <p>{f.a}</p>
            ) : (
              <p>
                We will share the details with you directly: please ask us in the enquiry form below.
                {review && <span className="ml-2 rounded-full border border-dashed border-current px-3 text-base font-semibold text-accent">TODO: client answer</span>}
              </p>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
