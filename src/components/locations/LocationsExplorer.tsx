"use client";

import type { ReactNode } from "react";
import { outletList, type OutletSlug } from "@/content/outlets";
import { useCity } from "@/providers/Providers";
import { CitySwitcher } from "../layout/CitySwitcher";

/** Kathmandu ⇄ Pokhara switcher: shows the chosen city's panel (both are server-rendered for SEO). */
export function LocationsExplorer({ panels }: { panels: Record<OutletSlug, ReactNode> }) {
  const { city } = useCity();
  return (
    <div>
      <div className="container-page">
        <CitySwitcher label="Choose a city to see its outlet" className="[&_button]:min-h-14 [&_button]:px-8 [&_button]:text-lg" />
      </div>
      {outletList.map((o) => (
        <div key={o.slug} hidden={o.slug !== city} className={o.slug === city ? "panel-in" : undefined}>
          {panels[o.slug]}
        </div>
      ))}
    </div>
  );
}
