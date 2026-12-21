import { Mail } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { OutletDetails } from "@/components/locations/OutletDetails";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { SampleBadge, TodoBlock } from "@/components/ui/SampleBadge";
import { Container, Section } from "@/components/ui/Section";
import { contactPage as c } from "@/content/contact";
import { outletList } from "@/content/outlets";
import { site } from "@/content/site";
import { getPublicConfig } from "@/lib/env";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact",
  description: "Call, WhatsApp or write to Kafemandu in Kathmandu or Pokhara.",
  path: "/contact",
  ogTitle: "Contact Kafemandu",
});

export default function ContactPage() {
  const { whatsapp } = getPublicConfig();
  const social = Object.entries(site.social).filter(([, v]) => v) as [string, string][];
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} body={c.hero.body} />
      <Section tone="white" className="!pt-8">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-display-md text-accent">Send us a note</h2>
            <div className="mt-8"><ContactForm /></div>
          </div>
          <aside className="space-y-10 lg:col-span-5" aria-label="Email and social">
            <div>
              <h2 className="font-display text-3xl text-accent">Email and social</h2>
              {site.email.general ? (
                <p className="mt-4"><a className="link-underline inline-flex min-h-11 items-center gap-2 text-xl" href={`mailto:${site.email.general}`}><Mail size={20} aria-hidden="true" />{site.email.general}</a></p>
              ) : (
                <div className="mt-4"><TodoBlock>General contact email not supplied yet (site.email.general).</TodoBlock></div>
              )}
              {social.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-3">{social.map(([k, v]) => <li key={k}><a className="link-underline inline-flex min-h-11 items-center text-xl capitalize" href={v} rel="noopener noreferrer" target="_blank">{k}</a></li>)}</ul>
              ) : (
                <div className="mt-4"><TodoBlock>Social media links not supplied yet (site.social).</TodoBlock></div>
              )}
            </div>
          </aside>
        </Container>
      </Section>
      <Section tone="cream">
        <Container>
          <h2 className="text-display-md text-accent">Our two outlets</h2>
          <div className="mt-3"><SampleBadge /></div>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            {outletList.map((o) => (
              <section key={o.slug} aria-labelledby={`c-${o.slug}`}>
                <h3 id={`c-${o.slug}`} className="mb-5 font-display text-3xl text-accent">{o.city}</h3>
                <OutletDetails outlet={o} whatsapp={whatsapp[o.slug]} />
              </section>
            ))}
          </div>
        </Container>
      </Section>
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />
    </>
  );
}
