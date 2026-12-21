import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "cream" | "white" | "stone" | "dark" | "maroon";
const tones: Record<Tone, string> = {
  cream: "bg-surface text-fg paper",
  white: "bg-white text-fg",
  stone: "theme-stone bg-surface text-fg paper",
  dark: "theme-dark bg-surface text-fg paper",
  maroon: "theme-maroon bg-surface text-fg paper",
};

export function Section({ tone = "cream", className, children, id, label }: { tone?: Tone; className?: string; children: ReactNode; id?: string; label?: string }) {
  return (
    <section id={id} aria-label={label} className={cn(tones[tone], "py-20 sm:py-24 lg:py-32", className)}>
      {children}
    </section>
  );
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("container-page", className)}>{children}</div>;
}

export function SectionHead({ eyebrow, title, body, className, as: Tag = "h2" }: { eyebrow?: string; title: ReactNode; body?: ReactNode; className?: string; as?: "h1" | "h2" }) {
  return (
    <div className={cn("max-w-3xl", className)}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <Tag className="text-display-lg text-accent">{title}</Tag>
      {body && <p className="mt-6 text-xl text-fg-muted max-w-2xl">{body}</p>}
    </div>
  );
}
