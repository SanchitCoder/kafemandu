"use client";

import { MapPin, Navigation } from "lucide-react";
import { useState } from "react";
import type { Outlet } from "@/content/outlets";
import { track } from "@/lib/analytics";
import { useConfig } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";

/**
 * Click-to-load Google Map. Until the visitor asks for it we show a static illustration: no third-party request,
 * no cookies, no layout shift (fixed aspect ratio). "Get directions" always works as a plain link.
 */
export function MapFacade({ outlet, className = "" }: { outlet: Outlet; className?: string }) {
  const [on, setOn] = useState(false);
  const { mapsKey } = useConfig();
  const q = outlet.geo ? `${outlet.geo.lat},${outlet.geo.lng}` : [outlet.streetAddress, outlet.mapQuery].filter(Boolean).join(", ");
  const src = mapsKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(mapsKey)}&q=${encodeURIComponent(q)}`
    : `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

  return (
    <div className={className}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-stone sm:aspect-[16/10]">
        {on ? (
          <iframe title={`Map of KAFEMANDU ${outlet.city}`} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0" allowFullScreen />
        ) : (
          <>
            <svg viewBox="0 0 400 260" aria-hidden="true" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
              <rect width="400" height="260" fill="#e7dccb" />
              <g fill="none" stroke="#f6efe3" strokeWidth="14" strokeLinecap="round">
                <path d="M-10 190C80 170 130 120 200 130s150 50 220 10" />
                <path d="M60-10C80 60 60 120 110 170s30 90 40 110" />
                <path d="M300-10c-20 80 20 120 0 190" />
              </g>
              <g fill="none" stroke="#d6c7b0" strokeWidth="5" strokeLinecap="round">
                <path d="M-10 90h140M170 40l230 30M0 240l140-40M230 210l180-30" />
                <path d="M120 0v70M350 100v160" />
              </g>
              <path d="M200 70c-17 0-30 13-30 30 0 22 30 52 30 52s30-30 30-52c0-17-13-30-30-30Z" fill="#7f0d15" />
              <circle cx="200" cy="100" r="11" fill="#f6efe3" />
            </svg>
            <div className="absolute inset-0 flex items-end justify-between gap-3 p-4">
              <p className="rounded-full bg-cream px-4 py-2 text-base font-semibold text-ink">{outlet.streetAddress ?? outlet.city}</p>
              <button type="button" className="btn" onClick={() => setOn(true)}><MapPin size={20} aria-hidden="true" strokeWidth={1.75} />Load interactive map</button>
            </div>
          </>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ButtonLink href={directions} external variant="secondary" onClick={() => track("directions_click", { outlet: outlet.slug })}>
          <Navigation size={20} aria-hidden="true" strokeWidth={1.75} />Get directions<span className="sr-only"> (opens in a new tab)</span>
        </ButtonLink>
        {!on && <p className="text-base text-fg-muted">The interactive map loads Google Maps only when you choose to.</p>}
      </div>
    </div>
  );
}
