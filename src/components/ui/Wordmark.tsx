import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * TEMPORARY typographic wordmark (no logo supplied — see site.logo.temporary).
 * The mark echoes the site's two motifs: an arch and a plate.
 * TODO: replace with the real logo files.
 */
export function Wordmark({ className, light, asLink = true }: { className?: string; light?: boolean; asLink?: boolean }) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2 sm:gap-3", className)}>
      <svg viewBox="0 0 26 30" fill="none" aria-hidden="true" className={cn("h-[26px] w-[22px] sm:h-[30px] sm:w-[26px]", light ? "text-cream" : "text-maroon")}>
        <path d="M2 29V13C2 6.9 6.9 2 13 2s11 4.9 11 11v16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="13" cy="19" r="5.2" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      <span className={cn("font-display text-[1.0625rem] font-semibold tracking-[0.14em] leading-none sm:text-[1.375rem] sm:tracking-[0.2em]", light ? "text-cream" : "text-maroon")} style={{ fontVariationSettings: '"SOFT" 100' }}>
        KAFEMANDU
      </span>
    </span>
  );
  if (!asLink) return inner;
  return (
    <Link href="/" aria-label="KAFEMANDU — home" className="inline-flex min-h-11 items-center">
      {inner}
    </Link>
  );
}
