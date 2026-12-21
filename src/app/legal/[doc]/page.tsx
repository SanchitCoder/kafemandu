import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CookieSettingsButton } from "@/components/layout/CookieSettings";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container, Section } from "@/components/ui/Section";
import { legalDocs, legalEntity, legalReviewNotice } from "@/content/legal";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

type Params = { doc: string };
export const dynamicParams = false;
export function generateStaticParams(): Params[] { return Object.keys(legalDocs).map((doc) => ({ doc })); }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { doc } = await params;
  const d = legalDocs[doc as keyof typeof legalDocs];
  if (!d) return {};
  return pageMeta({ title: d.title, description: d.description, path: `/legal/${d.slug}`, ogTitle: d.title });
}

export default async function LegalPage({ params }: { params: Promise<Params> }) {
  const { doc } = await params;
  const d = legalDocs[doc as keyof typeof legalDocs];
  if (!d) notFound();
  return (
    <>
      <Section tone="cream" className="!pb-8 !pt-16 lg:!pt-24">
        <Container className="max-w-3xl">
          <p className="eyebrow mb-4">Legal</p>
          <h1 className="text-display-lg text-accent">{d.title}</h1>
          <p className="mt-4 text-lg text-fg-muted">Last updated: {d.updated}</p>
          <p role="note" className="mt-6 rounded-2xl border-2 border-dashed border-maroon bg-white p-5 text-lg text-maroon">{legalReviewNotice}</p>
        </Container>
      </Section>
      <Section tone="white" className="!pt-8">
        <Container className="max-w-3xl">
          {d.sections.map((s) => (
            <section key={s.heading} className="mb-10">
              <h2 className="font-display text-3xl text-accent">{s.heading}</h2>
              {s.body.map((p) => <p key={p} className="mt-3 text-xl leading-relaxed">{p}</p>)}
            </section>
          ))}
          {d.slug === "cookies" && <div className="mb-10 rounded-2xl bg-cream p-6"><h2 className="font-display text-2xl text-accent">Your choice</h2><p className="mb-4 mt-2 text-lg">You can change your cookie choice at any time.</p><CookieSettingsButton /></div>}
          <p className="text-lg text-fg-muted">{legalEntity.name} · {legalEntity.address}{legalEntity.email ? ` · ${legalEntity.email}` : ""}</p>
        </Container>
      </Section>
      <JsonLd data={breadcrumbLd([{ name: d.title, path: `/legal/${d.slug}` }])} />
    </>
  );
}
