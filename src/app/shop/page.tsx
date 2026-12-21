import { PreorderForm } from "@/components/forms/PreorderForm";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { Arch } from "@/components/ui/Photo";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { Container, Section } from "@/components/ui/Section";
import { launchProduct as p } from "@/content/product";
import { shopPage } from "@/content/shop";
import { formatNpr } from "@/content/menu";
import { getPublicConfig } from "@/lib/env";
import { breadcrumbLd } from "@/lib/jsonld";
import { liveProviders } from "@/lib/payments";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Shop and launch",
  description: "Our first Kafemandu product. Pre-order when payments are open, or join the waitlist to be the first to know.",
  path: "/shop",
  ogTitle: "Be the first to know",
});

export default function ShopPage() {
  const providers = liveProviders().map(({ id, label }) => ({ id, label }));
  // Pre-order only when a real provider is configured AND the product has a price; otherwise: waitlist.
  const preorder = getPublicConfig().payments.any && p.preorderEnabled && p.price != null && providers.length > 0;

  return (
    <>
      <Section tone="cream" className="!pb-24 !pt-16 lg:!pt-24">
        <Container className="grid items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:order-2">
            <Arch name={p.image} sizes="(min-width: 1024px) 30rem, 90vw" priority className="mx-auto w-full max-w-md" ratio="aspect-[4/5]" />
          </div>
          <div className="lg:col-span-7 lg:order-1">
            <p className="eyebrow mb-4">{shopPage.eyebrow}</p>
            <h1 className="text-display-xl text-accent">{p.name}</h1>
            <div className="mt-3"><SampleBadge /></div>
            <p className="mt-6 max-w-xl font-display text-3xl text-fg">{p.tagline}</p>
            <p className="mt-4 max-w-xl text-xl text-fg-muted">{p.description}</p>
            <ul className="mt-6 space-y-1 text-lg">{p.details.map((d) => <li key={d} className="flex gap-3"><span aria-hidden="true" className="text-accent">·</span>{d}</li>)}</ul>
            {preorder && p.price != null && <p className="price mt-8 font-display text-5xl text-accent">{formatNpr(p.price)}</p>}
          </div>
        </Container>
      </Section>

      <Section tone="white" className="!py-16 lg:!py-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-display-md text-accent">{preorder ? shopPage.preorderTitle : shopPage.waitlistTitle}</h2>
            <p className="mt-4 text-xl text-fg-muted">{preorder ? shopPage.preorderBody : shopPage.waitlistBody}</p>
          </div>
          <div className="lg:col-span-8 lg:max-w-2xl">
            {preorder && p.price != null ? <PreorderForm productId={p.id} unitPrice={p.price} providers={providers} /> : <WaitlistForm productId={p.id} />}
          </div>
        </Container>
      </Section>
      <JsonLd data={breadcrumbLd([{ name: "Shop", path: "/shop" }])} />
    </>
  );
}
