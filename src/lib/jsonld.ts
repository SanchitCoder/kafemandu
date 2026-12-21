import { jobs, type Job } from "@/content/jobs";
import { outletList, outlets, schemaDay, type Outlet } from "@/content/outlets";
import { site } from "@/content/site";
import { franchisePage } from "@/content/franchise";
import { imageCredit, type ImageKey } from "@/content/images";

const abs = (path: string) => `${site.url}${path}`;
const imgUrl = (k: ImageKey) => abs(imageCredit(k).src);

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": abs("/#organization"),
  name: site.name,
  url: site.url,
  description: site.description,
  slogan: site.tagline,
  areaServed: ["Kathmandu", "Pokhara"],
  ...(Object.values(site.social).some(Boolean) ? { sameAs: Object.values(site.social).filter(Boolean) } : {}),
});

export const outletLd = (o: Outlet) => ({
  "@context": "https://schema.org",
  "@type": ["CafeOrCoffeeShop", "Restaurant"],
  "@id": abs(`/locations/${o.slug}#outlet`),
  name: o.name,
  url: abs(`/locations/${o.slug}`),
  image: imgUrl(o.images.card),
  parentOrganization: { "@id": abs("/#organization") },
  address: {
    "@type": "PostalAddress",
    ...(o.streetAddress ? { streetAddress: o.streetAddress } : {}),
    addressLocality: o.locality,
    ...(o.region ? { addressRegion: o.region } : {}),
    addressCountry: o.country,
  },
  ...(o.geo ? { geo: { "@type": "GeoCoordinates", latitude: o.geo.lat, longitude: o.geo.lng } } : {}),
  telephone: o.phoneTel,
  openingHoursSpecification: o.hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days.map((d) => schemaDay[d]),
    opens: h.opens,
    closes: h.closes,
  })),
  servesCuisine: ["Coffee", "Breakfast", "Pan-Asian"],
  menu: abs("/menu"),
  acceptsReservations: abs("/reserve"),
  ...(o.priceRange ? { priceRange: o.priceRange } : {}),
});

export const jobLd = (j: Job) => ({
  "@context": "https://schema.org",
  "@type": "JobPosting",
  title: j.title,
  description: `<p>${j.summary}</p><ul>${j.responsibilities.map((r) => `<li>${r}</li>`).join("")}</ul>`,
  datePosted: j.datePosted,
  validThrough: j.validThrough,
  employmentType: j.type === "Full-time" ? "FULL_TIME" : "PART_TIME",
  hiringOrganization: { "@type": "Organization", name: site.name, sameAs: site.url },
  jobLocation: (j.outlet === "any" ? outletList : [outlets[j.outlet]]).map((o) => ({
    "@type": "Place",
    address: { "@type": "PostalAddress", addressLocality: o.locality, addressCountry: o.country },
  })),
  directApply: true,
});
export const liveJobsLd = () => jobs.filter((j) => j.live).map(jobLd);

export const faqLd = () => {
  const answered = franchisePage.faqs.filter((f) => f.a);
  if (!answered.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: answered.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
};

export const breadcrumbLd = (trail: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "/" }, ...trail].map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
});
