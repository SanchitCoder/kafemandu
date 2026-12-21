import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Section";

/** Standard interior-page header: eyebrow, big serif title, intro, optional actions. Tone follows the theme classes. */
export function PageHero({ eyebrow, title, body, tone = "cream", children, className }: { eyebrow: string; title: ReactNode; body?: ReactNode; tone?: "cream" | "maroon" | "dark" | "stone"; children?: ReactNode; className?: string }) {
  const t = { cream: "", maroon: "theme-maroon", dark: "theme-dark", stone: "theme-stone" }[tone];
  return (
    <section className={cn("paper bg-surface pb-16 pt-16 text-fg lg:pb-20 lg:pt-24", t, className)}>
      <Container>
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className="text-display-xl max-w-5xl text-accent">{title}</h1>
        {body && <p className="mt-6 max-w-2xl text-xl text-fg">{body}</p>}
        {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
      </Container>
    </section>
  );
}
