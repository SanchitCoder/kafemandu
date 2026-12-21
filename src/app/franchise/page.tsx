import { FranchiseForm } from "@/components/forms/FranchiseForm";
import { ButtonLink } from "@/components/ui/Button";
import { FaqList } from "@/components/ui/FaqList";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Container, Section, SectionHead } from "@/components/ui/Section";
import { Timeline } from "@/components/ui/Timeline";
import { franchisePage as f } from "@/content/franchise";
import { breadcrumbLd, faqLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Franchise: bring Kafemandu to your city",
  description: "Open a KAFEMANDU in your city: a full-day café and Pan-Asian restaurant for guests of every age. See the process and send an enquiry.",
  path: "/franchise",
  ogTitle: "Bring Kafemandu to your city",
});

export default function FranchisePage() {
  return (
    <>
      <PageHero tone="maroon" eyebrow={f.hero.eyebrow} title={f.hero.title} body={f.hero.body}>
        <ButtonLink href="#enquire" size="lg">Send an enquiry</ButtonLink>
        <ButtonLink href="#process" variant="secondary" size="lg">See the process</ButtonLink>
      </PageHero>

      <Section tone="cream">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Why Kafemandu" title="A model built around the whole day." />
            <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-hidden rounded-t-[999px] bg-stone lg:block"><Photo name="interior-wood" fill sizes="24rem" /></div>
          </div>
          <ol className="lg:col-span-7">
            {f.why.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 80} className="grid gap-3 border-t border-line py-9 first:border-t-2 first:border-maroon sm:grid-cols-[4rem_1fr]">
                <span aria-hidden="true" className="font-display text-3xl text-accent">0{i + 1}</span>
                <div><h3 className="text-display-md text-fg">{w.title}</h3><p className="mt-3 max-w-xl text-xl text-fg-muted">{w.body}</p></div>
              </Reveal>
            ))}
          </ol>
        </Container>
      </Section>

      <Section tone="white" id="process">
        <Container>
          <SectionHead eyebrow="The process" title="From first conversation to agreement." body="Four steps. The details of each will be confirmed with you on the discovery call." />
          <div className="mt-14"><Timeline steps={f.steps} /></div>
        </Container>
      </Section>

      <Section tone="stone">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHead eyebrow="Questions" title="Good to know." /></div>
          <div className="lg:col-span-8"><FaqList items={f.faqs} /></div>
        </Container>
      </Section>

      <Section tone="white" id="enquire-section">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Enquire" title="Tell us about you." body="A few questions so we can have a useful first conversation. Franchise enquiries are handled as a priority." />
          </div>
          <div className="lg:col-span-8"><FranchiseForm /></div>
        </Container>
      </Section>
      <JsonLd data={[faqLd(), breadcrumbLd([{ name: "Franchise", path: "/franchise" }])]} />
    </>
  );
}
