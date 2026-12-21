import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { LiteVideo } from "@/components/ui/LiteVideo";
import { PageHero } from "@/components/ui/PageHero";
import { Arch, Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { TodoBlock } from "@/components/ui/SampleBadge";
import { Container, Section, SectionHead } from "@/components/ui/Section";
import { aboutPage as a } from "@/content/about";
import { outletList } from "@/content/outlets";
import { site } from "@/content/site";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About",
  description: "Kafemandu is an all-day café and Pan-Asian restaurant in Kathmandu and Pokhara: small plates, a table for all ages, from first coffee to last course.",
  path: "/about",
  ogTitle: "A table for every hour",
});

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow={a.hero.eyebrow} title={a.hero.title} body={a.hero.body}>
        <ButtonLink href="/reserve" size="lg">Reserve a table</ButtonLink>
        <ButtonLink href="/menu" variant="secondary" size="lg">View menu</ButtonLink>
      </PageHero>

      <Section tone="white">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Arch name="people-older-couple" sizes="(min-width: 1024px) 28rem, 90vw" className="mx-auto w-full max-w-md lg:sticky lg:top-28" />
          </div>
          <div className="lg:col-span-7">
            <SectionHead eyebrow="The idea" title="One place for the whole day." />
            <ol className="mt-10 divide-y divide-line border-y border-line">
              {a.ideas.map((x, i) => (
                <li key={x.title}>
                  <Reveal className="grid gap-3 py-8 sm:grid-cols-[4rem_1fr]">
                    <span aria-hidden="true" className="font-display text-4xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="font-display text-3xl text-accent">{x.title}</h3>
                      <p className="mt-2 max-w-xl text-xl">{x.body}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      {site.video && (
        <Section tone="cream" className="!py-16"><Container className="max-w-4xl"><LiteVideo /></Container></Section>
      )}

      <Section tone="cream">
        <Container>
          <SectionHead eyebrow="Two cities" title={a.cities.title} body={a.cities.body} />
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {outletList.map((o) => (
              <a key={o.slug} href={`/locations/${o.slug}`} className="group block rounded-3xl focus-visible:outline-offset-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-stone">
                  <Photo name={o.images.card} fill sizes="(min-width: 768px) 40rem, 90vw" className="transition-transform duration-500 group-hover:scale-[1.02]" />
                </div>
                <p className="mt-4 font-display text-3xl text-accent link-underline inline-block">{o.city}</p>
                <p className="mt-1 text-lg text-fg-muted">{o.blurb}</p>
              </a>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="white">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Team" title={a.team.title} body={a.team.body} />
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/careers">See open roles</ButtonLink>
              <ButtonLink href="/franchise" variant="secondary">Franchise enquiries</ButtonLink>
            </div>
            <div className="mt-10"><TodoBlock>Founder or brand story: {site.founderStory ?? "not yet supplied by the client."} Add it in site.ts (founderStory). Real team photography replaces the stock images on this page.</TodoBlock></div>
            {site.founderStory && <p className="mt-10 max-w-xl text-xl">{site.founderStory}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone"><Photo name="craft-dumplings" fill sizes="(min-width: 1024px) 20rem, 45vw" /></div>
            <div className="relative mt-10 aspect-[3/4] overflow-hidden rounded-2xl bg-stone"><Photo name="interior-bar" fill sizes="(min-width: 1024px) 20rem, 45vw" /></div>
          </div>
        </Container>
      </Section>
      <JsonLd data={breadcrumbLd([{ name: "About", path: "/about" }])} />
    </>
  );
}
