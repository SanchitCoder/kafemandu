"use client";

import { Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { outlets, hoursSummary } from "@/content/outlets";
import { primaryNav } from "@/content/nav";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { useCity } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";
import { Wordmark } from "../ui/Wordmark";
import { CitySwitcher } from "./CitySwitcher";
import { MobileNav } from "./MobileNav";

export function Header() {
  const pathname = usePathname();
  const { city } = useCity();
  const o = outlets[city];

  return (
    <>
      {/* Utility bar (desktop): city, hours, always visible at the top of every page */}
      <div className="theme-maroon hidden bg-surface text-fg lg:block">
        <div className="container-page flex items-center justify-between gap-6 py-1.5">
          <CitySwitcher variant="bar" className="[&_button]:min-h-9" />
          <p className="text-base">
            <span className="font-semibold">{o.city}</span> · {hoursSummary(o)}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-cream">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4">
          <Wordmark />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 xl:gap-3">
              {primaryNav.map((n) => {
                const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full px-3.5 text-[1.0625rem] font-semibold underline-offset-[0.45em] decoration-2 xl:px-4",
                        active ? "text-maroon underline" : "text-ink hover:text-maroon hover:underline",
                      )}
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-3">
            <a
              href={`tel:${o.phoneTel}`}
              onClick={() => track("call_click", { outlet: city, place: "header" })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 font-semibold text-ink hover:text-maroon sm:gap-2 sm:px-3"
              aria-label={`Call ${o.city}: ${o.phone}`}
            >
              <Phone size={20} aria-hidden="true" strokeWidth={1.75} />
              <span className="xl:hidden">Call</span>
              <span className="tabular hidden xl:inline">{o.phone}</span>
            </a>
            <ButtonLink href="/reserve" className="hidden lg:inline-flex">Reserve a table</ButtonLink>
            <MobileNav />
          </div>
        </div>
      </header>
    </>
  );
}
