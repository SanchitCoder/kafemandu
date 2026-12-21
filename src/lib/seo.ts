import type { Metadata } from "next";
import { site } from "@/content/site";

/** Per-page metadata with canonical URL + branded Open Graph / Twitter image (from /og). */
export function pageMeta({ title, description, path, ogTitle }: { title: string; description: string; path: string; ogTitle?: string }): Metadata {
  const og = `/og?title=${encodeURIComponent(ogTitle ?? title)}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, title: `${title} · ${site.name}`, description, url: path, locale: "en_NP", images: [{ url: og, width: 1200, height: 630, alt: `${site.name}: ${ogTitle ?? title}` }] },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images: [og] },
  };
}
