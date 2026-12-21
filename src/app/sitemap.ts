import type { MetadataRoute } from "next";
import { outletSlugs } from "@/content/outlets";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "weekly"], ["/menu", 0.9, "weekly"], ["/reserve", 0.9, "monthly"], ["/franchise", 0.9, "monthly"],
    ["/locations", 0.8, "monthly"], ...outletSlugs.map((s) => [`/locations/${s}`, 0.8, "monthly"] as [string, number, "monthly"]),
    ["/careers", 0.7, "weekly"], ["/shop", 0.6, "weekly"], ["/about", 0.6, "yearly"], ["/contact", 0.6, "yearly"],
    ["/legal/privacy", 0.2, "yearly"], ["/legal/terms", 0.2, "yearly"], ["/legal/cookies", 0.2, "yearly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${site.url}${path}`, lastModified: now, changeFrequency, priority }));
}
