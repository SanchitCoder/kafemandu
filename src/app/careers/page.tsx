import Link from "next/link";
import { CareerFormSection } from "@/components/forms/CareerFormSection";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { Container, Section, SectionHead } from "@/components/ui/Section";
import { careersPage as c } from "@/content/careers";
import { jobs, cvRules } from "@/content/jobs";
import { outlets } from "@/content/outlets";
import { breadcrumbLd, liveJobsLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Careers",
  description: "Join the KAFEMANDU team in Kathmandu and Pokhara. See open roles and apply with your CV.",
  path: "/careers",
  ogTitle: "Join the team at Kafemandu",
});

export default function CareersPage() {
  const live = jobs.filter((j) => j.live);
  return (
    <>
      <PageHero tone="dark" eyebrow={c.hero.eyebrow} title={c.hero.title} body={c.hero.body}>
        <ButtonLink href="#roles" size="lg">See open roles</ButtonLink>
        <ButtonLink href="#apply" variant="secondary" size="lg">Apply now</ButtonLink>
      </PageHero>

      <Section tone="cream">
        <Container className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-t-[999px] bg-stone"><Photo name="craft-dumplings" fill sizes="(min-width: 1024px) 28rem, 90vw" /></div>
          </div>
          <div className="lg:col-span-7">
            <SectionHead eyebrow="Working here" title="A table worth looking after." />
            <ul className="mt-10 space-y-8">
              {c.culture.map((x, i) => (
                <Reveal as="li" key={x.title} delay={i * 80} className="border-t border-line pt-6">
                  <h3 className="font-display text-3xl text-fg">{x.title}</h3>
                  <p className="mt-2 max-w-xl text-xl text-fg-muted">{x.body}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section tone="white" id="roles">
        <Container>
          <SectionHead eyebrow="Open roles" title="Where you could fit." />
          {live.length === 0 ? (
            <p className="mt-10 max-w-xl text-xl">{c.noRoles}</p>
          ) : (
            <ul className="mt-12 divide-y divide-line border-y border-line">
              {live.map((j) => (
                <li key={j.id}>
                  <details className="group py-2">
                    <summary className="flex min-h-16 cursor-pointer list-none flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 [&::-webkit-details-marker]:hidden">
                      <span className="font-display text-3xl text-accent">{j.title} <SampleBadge className="ml-2 align-middle" /></span>
                      <span className="text-lg text-fg-muted">{j.team} · {j.outlet === "any" ? "Kathmandu or Pokhara" : outlets[j.outlet].city} · {j.type}</span>
                    </summary>
                    <div className="max-w-3xl pb-6 text-lg">
                      <p>{j.summary}</p>
                      <ul className="mt-4 list-disc space-y-1 pl-6">{j.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
                      <Link href={`/careers?role=${j.id}#apply`} className="btn mt-6">Apply for this role</Link>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </Section>

      <Section tone="stone" id="apply-section">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Apply" title="Send us your CV." body={`Attach a ${cvRules.label}. We keep applications on file.`} />
          </div>
          <div className="lg:col-span-8"><CareerFormSection roles={live.map(({ id, title }) => ({ id, title }))} /></div>
        </Container>
      </Section>
      <JsonLd data={[...liveJobsLd(), breadcrumbLd([{ name: "Careers", path: "/careers" }])]} />
    </>
  );
}
