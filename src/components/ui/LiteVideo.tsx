"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { site } from "@/content/site";

const embedUrl = (v: NonNullable<typeof site.video>) =>
  v.provider === "youtube" ? `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`
  : v.provider === "vimeo" ? `https://player.vimeo.com/video/${v.id}?autoplay=1`
  : `https://www.loom.com/embed/${v.id}?autoplay=1`;

/**
 * Lite video facade: a local poster + play button; the third-party iframe loads only on click.
 * Renders nothing until the client supplies a video in site.video (TODO).
 */
export function LiteVideo({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  const v = site.video;
  if (!v) return null;
  return (
    <div className={`relative aspect-video overflow-hidden rounded-3xl bg-ink ${className}`}>
      {on ? (
        <iframe src={embedUrl(v)} title={v.title} className="absolute inset-0 size-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 grid size-full place-items-center text-white" aria-label={`Play video: ${v.title}`}>
          {v.poster && <Image src={v.poster} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-80 transition-opacity group-hover:opacity-100" />}
          <span className="relative grid size-20 place-items-center rounded-full bg-maroon ring-4 ring-cream/80"><Play size={32} aria-hidden="true" fill="currentColor" /></span>
        </button>
      )}
    </div>
  );
}
