import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { careersTeaser, citiesSection, franchiseTeaser, gallerySection, newsletter, platesSection, usps } from "@/content/home";
import { featuredPlates } from "@/content/menu";
import { formatTime, outletList } from "@/content/outlets";
import { NewsletterForm } from "../forms/NewsletterForm";
import { ButtonLink } from "../ui/Button";
import { Photo } from "../ui/Photo";
import { Reveal } from "../ui/Reveal";
import { Container, Section, SectionHead } from "../ui/Section";
import { Plate } from "./Plate";
import type { ImageKey } from "@/content/images";

/** USP band — editorial rows, not a row of icon cards. */
export function UspBand() {
  return (
    <Section tone="white">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow mb-4">{usps.eyebrow}</p>
            <h2 className="text-display-lg text-accent lg:sticky lg:top-32">{usps.title}</h2>
          </div>
          <ol className="lg:col-span-8">
            {usps.items.map((u, i) => (
              <Reveal as="li" key={u.n} delay={i * 80} className="grid gap-4 border-t border-line py-10 sm:grid-cols-[5rem_1fr] first:border-t-2 first:border-maroon first:pt-10">
                <span className="font-display text-4xl text-accent" aria-hidden="true">{u.n}</span>
                <div>
                  <h3 className="text-display-md text-fg">{u.title}</h3>
                  <p className="mt-4 max-w-xl text-xl text-fg-muted">{u.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}

/** Featured small plates (from menu data), staggered so it reads as a laid table, not a grid of cards. */
export function FeaturedPlates() {
  const items = featuredPlates.slice(0, 6);
  const offsets = ["", "lg:mt-16", "lg:mt-6", "lg:mt-20", "", "lg:mt-14"];
  return (
    <Section tone="cream">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow={platesSection.eyebrow} title={platesSection.title} body={platesSection.body} />
          <ButtonLink href="/menu" variant="secondary">See the full menu <ArrowRight size={18} aria-hidden="true" strokeWidth={1.75} /></ButtonLink>
        </div>
        <ul className="mt-16 grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => (
            <Reveal as="li" key={it.id} delay={(i % 3) * 90} className={offsets[i]}>
              <Plate item={it} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function CitiesBand() {
  return (
    <Section tone="stone">
      <Container>
        <SectionHead eyebrow={citiesSection.eyebrow} title={citiesSection.title} body={citiesSection.body} />
        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          {outletList.map((o, i) => (
            <Reveal key={o.slug} delay={i * 100} className={i === 0 ? "lg:col-span-7" : "lg:col-span-5 lg:mt-24"}>
              <article className="group">
                <Link href={`/locations/${o.slug}`} className="relative block overflow-hidden rounded-t-[999px] bg-stone" aria-label={`${o.city} outlet`}>
                  <div className={i === 0 ? "relative aspect-[4/3] lg:aspect-[16/11]" : "relative aspect-[4/3] lg:aspect-[4/5]"}>
                    <Photo name={o.images.card} fill sizes={i === 0 ? "(min-width: 1024px) 56vw, 92vw" : "(min-width: 1024px) 40vw, 92vw"} className="transition-transform duration-700 ease-quiet group-hover:scale-[1.03]" />
                  </div>
                </Link>
                <div className="mt-6 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <h3 className="text-display-md text-accent">{o.city}</h3>
                    <p className="mt-2 max-w-md text-lg text-fg-muted">{o.blurb}</p>
                    <p className="tabular mt-3 text-base font-semibold text-fg">{o.hours[0].days.length === 7 ? "Daily" : ""} · {formatTime(o.hours[0].opens)} – {formatTime(o.hours[0].closes)}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <ButtonLink href={`/locations/${o.slug}`} variant="secondary">Visit {o.city}</ButtonLink>
                    <ButtonLink href={`/reserve?outlet=${o.slug}`}>Reserve</ButtonLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

const strip: { name: ImageKey; tall?: boolean }[] = [
  { name: "interior-bar", tall: true }, { name: "people-older-couple" }, { name: "drink-latte", tall: true }, { name: "dinner-table" },
  { name: "people-friends" }, { name: "craft-dumplings" }, { name: "interior-sunlit", tall: true }, { name: "breakfast-eggs", tall: true },
];

export function GalleryStrip() {
  return (
    <Section tone="cream" className="overflow-hidden !pb-0">
      <Container><SectionHead eyebrow={gallerySection.eyebrow} title={gallerySection.title} /></Container>
      <div role="region" aria-label="Photo gallery, scrolls sideways" tabIndex={0} className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(1.25rem,calc((100vw-82rem)/2+3rem))] pb-20">
        {strip.map((s) => (
          <figure key={s.name} className={`relative shrink-0 snap-start overflow-hidden rounded-2xl bg-stone ${s.tall ? "h-[26rem] w-[18.5rem] sm:h-[30rem] sm:w-[22rem]" : "h-[26rem] w-[24rem] sm:h-[30rem] sm:w-[34rem]"}`}>
            <Photo name={s.name} fill sizes="(min-width: 640px) 34rem, 24rem" />
          </figure>
        ))}
      </div>
    </Section>
  );
}

export function NewsletterBand() {
  return (
    <Section tone="white" className="!py-20 lg:!py-24">
      <Container className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-3">{newsletter.eyebrow}</p>
          <h2 className="text-display-md text-accent">{newsletter.title}</h2>
          <p className="mt-4 max-w-md text-xl text-fg-muted">{newsletter.body}</p>
        </div>
        <div className="lg:col-span-7"><NewsletterForm /></div>
      </Container>
    </Section>
  );
}

export function FranchiseAndCareers() {
  return (
    <section aria-label="Franchise and careers" className="grid lg:grid-cols-2">
      <div className="theme-maroon paper relative bg-surface text-fg">
        <div className="relative px-[max(1.25rem,4vw)] py-20 lg:px-16 lg:py-28 xl:pl-[max(4rem,calc((100vw-82rem)/2+3rem))]">
          <p className="eyebrow mb-4">{franchiseTeaser.eyebrow}</p>
          <h2 className="text-display-lg">{franchiseTeaser.title}</h2>
          <p className="mt-6 max-w-lg text-xl">{franchiseTeaser.body}</p>
          <ButtonLink href="/franchise" size="lg" className="mt-9">{franchiseTeaser.cta} <ArrowRight size={20} aria-hidden="true" strokeWidth={1.75} /></ButtonLink>
        </div>
      </div>
      <div className="theme-dark paper relative bg-surface text-fg">
        <div className="relative px-[max(1.25rem,4vw)] py-20 lg:px-16 lg:py-28 xl:pr-[max(4rem,calc((100vw-82rem)/2+3rem))]">
          <p className="eyebrow mb-4">{careersTeaser.eyebrow}</p>
          <h2 className="text-display-lg">{careersTeaser.title}</h2>
          <p className="mt-6 max-w-lg text-xl">{careersTeaser.body}</p>
          <ButtonLink href="/careers" variant="secondary" size="lg" className="mt-9">{careersTeaser.cta} <ArrowRight size={20} aria-hidden="true" strokeWidth={1.75} /></ButtonLink>
        </div>
      </div>
    </section>
  );
}
