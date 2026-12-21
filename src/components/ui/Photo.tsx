import Image from "next/image";
import { img, type ImageKey } from "@/content/images";
import { cn } from "@/lib/cn";

/**
 * A content image from the catalogue, with explicit intrinsic size (no layout shift),
 * meaningful alt text and the catalogue's focal point.
 */
export function Photo({
  name, sizes, priority, className, fill, alt, quality,
}: { name: ImageKey; sizes: string; priority?: boolean; className?: string; fill?: boolean; alt?: string; quality?: 70 | 75 }) {
  const i = img(name);
  const common = { src: i.src, alt: alt ?? i.alt, sizes, quality: quality ?? 70, style: { objectPosition: i.position }, className: cn("object-cover", className) };
  return fill ? (
    <Image {...common} alt={common.alt} fill priority={priority} data-placeholder={i.placeholder || undefined} />
  ) : (
    <Image {...common} alt={common.alt} width={i.width} height={i.height} priority={priority} data-placeholder={i.placeholder || undefined} />
  );
}

/** Arch-shaped crop — the site's signature image mask. */
export function Arch({ name, sizes, priority, className, ratio = "aspect-[4/5]", alt }: { name: ImageKey; sizes: string; priority?: boolean; className?: string; ratio?: string; alt?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-t-[999px] bg-stone", ratio, className)}>
      <Photo name={name} sizes={sizes} priority={priority} fill alt={alt} />
    </div>
  );
}
