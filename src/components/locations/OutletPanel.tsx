import Link from "next/link";
import type { Outlet } from "@/content/outlets";
import { MapFacade } from "./MapFacade";
import { OutletDetails } from "./OutletDetails";
import { Photo } from "../ui/Photo";
import { SampleBadge } from "../ui/SampleBadge";

export function OutletPanel({ outlet, whatsapp, headingLevel = 2 }: { outlet: Outlet; whatsapp: string | null; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="mt-10" aria-labelledby={`outlet-${outlet.slug}`}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-stone sm:aspect-[21/9]">
        <Photo name={outlet.images.hero} fill sizes="(min-width: 1312px) 1312px, 100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-cream sm:p-10">
          <H id={`outlet-${outlet.slug}`} className="text-display-lg">{outlet.city}</H>
          <p className="mt-2 max-w-xl text-lg">{outlet.blurb}</p>
        </div>
      </div>
      <div className="mt-6"><SampleBadge /></div>
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <OutletDetails outlet={outlet} whatsapp={whatsapp} />
        <MapFacade outlet={outlet} />
      </div>
      <p className="mt-8"><Link href={`/locations/${outlet.slug}`} className="link-underline inline-flex min-h-11 items-center">Everything about {outlet.city}</Link></p>
    </article>
  );
}
