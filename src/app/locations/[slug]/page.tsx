import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapFacade } from "@/components/locations/MapFacade";
import { OutletDetails } from "@/components/locations/OutletDetails";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Photo } from "@/components/ui/Photo";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { Container, Section } from "@/components/ui/Section";
import { outlets, outletSlugs, type OutletSlug } from "@/content/outlets";
import { getPublicConfig } from "@/lib/env";
import { breadcrumbLd, outletLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return outletSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const o = outlets[slug as OutletSlug];
  if (!o) return {};
  return pageMeta({
    title: `KAFEMANDU ${o.city}`,
    description: `KAFEMANDU in ${o.city}: opening hours, phone, WhatsApp, map and directions. Coffee, breakfast, Pan-Asian lunch and dinner.`,
    path: `/locations/${o.slug}`,
    ogTitle: `KAFEMANDU ${o.city}`,
  });
}

export default async function OutletPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const outlet = outlets[slug as OutletSlug];
  if (!outlet) notFound();
  const other = outlets[outlet.slug === "kathmandu" ? "pokhara" : "kathmandu"];
  const cfg = getPublicConfig();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-cream">
        <div className="absolute inset-0 -z-10">
          <Photo name={outlet.images.hero} fill sizes="100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/35" />
        </div>
        <div className="container-page flex min-h-[26rem] flex-col justify-end pb-14 pt-32 lg:min-h-[34rem]">
          <p className="eyebrow !text-candle">Location</p>
          <h1 className="text-display-xl mt-3">{outlet.city}</h1>
          <p className="mt-4 max-w-xl text-xl">{outlet.blurb}</p>
          <div className="mt-4"><SampleBadge /></div>
        </div>
      </section>

      <Section tone="cream">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="text-display-md text-accent">Visit us</h2>
            <div className="mt-8"><OutletDetails outlet={outlet} whatsapp={cfg.whatsapp[outlet.slug]} /></div>
          </div>
          <MapFacade outlet={outlet} />
        </Container>
      </Section>

      <Section tone="white" className="!py-16 lg:!py-24">
        <Container>
          <h2 className="text-display-md text-accent">Around the table</h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {outlet.images.gallery.map((g, i) => (
              <li key={g} className={`relative overflow-hidden bg-stone ${i % 2 ? "rounded-t-[999px] aspect-[3/4]" : "rounded-2xl aspect-[3/4] lg:mt-10"}`}>
                <Photo name={g} fill sizes="(min-width: 1024px) 20vw, 45vw" />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="maroon" className="!py-16 lg:!py-20">
        <Container className="flex flex-wrap items-center justify-between gap-8">
          <div>
            <h2 className="text-display-md">Reserve your table in {outlet.city}.</h2>
            <p className="mt-3 text-xl">Or take a look at {other.city}.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/reserve?outlet=${outlet.slug}`} size="lg">Reserve a table</ButtonLink>
            <ButtonLink href={`/locations/${other.slug}`} variant="secondary" size="lg">Visit {other.city}</ButtonLink>
          </div>
        </Container>
      </Section>
      <JsonLd data={[outletLd(outlet), breadcrumbLd([{ name: "Locations", path: "/locations" }, { name: outlet.city, path: `/locations/${outlet.slug}` }])]} />
    </>
  );
}
