import { Flame, Leaf } from "lucide-react";
import { formatNpr, spiceLabels, type MenuItem } from "@/content/menu";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { Photo } from "../ui/Photo";
import { SampleBadge } from "../ui/SampleBadge";

/**
 * A "small plate": a round photograph (the plate) with its name, line and price beneath.
 * `placeholder` photos are stock stand-ins until real dish photography arrives.
 */
export function Plate({ item, className, priority }: { item: MenuItem; className?: string; priority?: boolean }) {
  return (
    <article className={cn("group plate-lift", className)}>
      <div className="relative">
        <div className="relative aspect-square overflow-hidden rounded-full bg-stone shadow-[0_18px_40px_-18px_rgba(27,20,17,0.55)] ring-1 ring-line">
          <Photo name={item.image} fill sizes="(min-width: 1024px) 20rem, (min-width: 640px) 30vw, 70vw" priority={priority} />
        </div>
        <div className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2"><SampleBadge /></div>
      </div>
      <div className="mt-7 text-center">
        <h3 className="font-display text-2xl leading-tight text-fg">{item.name}</h3>
        <p className="mx-auto mt-2 max-w-[17rem] text-base text-fg-muted">{item.description}</p>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-base">
          <span className="price font-semibold text-fg">{item.price != null ? formatNpr(item.price) : "Price to be confirmed"}</span>
          {site.menuFields.vegetarian && item.vegetarian && (
            <span className="inline-flex items-center gap-1 text-fg-muted"><Leaf size={18} aria-hidden="true" strokeWidth={1.75} />Vegetarian</span>
          )}
          {site.menuFields.spice && item.spice > 0 && (
            <span className="inline-flex items-center gap-1 text-fg-muted"><Flame size={18} aria-hidden="true" strokeWidth={1.75} />{spiceLabels[item.spice]}</span>
          )}
        </p>
      </div>
    </article>
  );
}
