import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "light";
const classes = (variant: Variant, size: "md" | "lg", extra?: string) =>
  cn("btn", variant === "secondary" && "btn-secondary", variant === "light" && "btn-light", size === "lg" && "btn-lg", extra);

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "md" | "lg" }) {
  return <button type="button" {...props} className={classes(variant, size, className)} />;
}

export function ButtonLink({ href, variant = "primary", size = "md", className, children, external, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: Variant; size?: "md" | "lg"; children: ReactNode; external?: boolean }) {
  const cls = classes(variant, size, className);
  if (external || /^(https?:|tel:|mailto:)/.test(href))
    return <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>{children}</a>;
  return <Link href={href} className={cls} {...props}>{children}</Link>;
}
