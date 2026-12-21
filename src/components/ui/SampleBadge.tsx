import { getPublicConfig } from "@/lib/env";

/** "Sample content" ribbon — only when NEXT_PUBLIC_SHOW_SAMPLE_BADGE=true. Server component. */
export function SampleBadge({ className = "" }: { className?: string }) {
  if (!getPublicConfig().showSampleBadge) return null;
  return (
    <span className={`inline-flex items-center rounded-full border border-dashed border-current bg-white px-2.5 py-0.5 text-base font-semibold text-maroon ${className}`}>
      Sample content
    </span>
  );
}

/** Visible-only-in-review placeholder for content the client still owes us. */
export function TodoBlock({ children }: { children: React.ReactNode }) {
  if (!getPublicConfig().showSampleBadge) return null;
  return (
    <div className="rounded-2xl border-2 border-dashed border-maroon bg-white p-6 text-maroon">
      <p className="font-semibold">TODO · client content</p>
      <p className="mt-1 text-fg-muted">{children}</p>
    </div>
  );
}
