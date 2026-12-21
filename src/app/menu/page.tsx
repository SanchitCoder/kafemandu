import { Download } from "lucide-react";
import { Plate } from "@/components/home/Plate";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { Container } from "@/components/ui/Section";
import { TodoBlock } from "@/components/ui/SampleBadge";
import { menuItems } from "@/content/menu";
import { site } from "@/content/site";
import { breadcrumbLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Menu",
  description: "Coffee and drinks, breakfast, Pan-Asian lunch and dinner: small plates made for sharing, from first coffee to last course.",
  path: "/menu",
  ogTitle: "The menu follows the day",
});

export default function MenuPage() {
  const plates = Object.fromEntries(menuItems.map((m) => [m.id, <Plate key={m.id} item={m} />]));
  const meta = menuItems.map(({ id, category, vegetarian, spice }) => ({ id, category, vegetarian, spice }));
  return (
    <>
      <section className="paper bg-surface pb-12 pt-16 text-fg lg:pb-16 lg:pt-24">
        <Container>
          <p className="eyebrow mb-4">Menu</p>
          <h1 className="text-display-xl max-w-5xl text-accent">The menu follows the day.</h1>
          <p className="mt-6 max-w-2xl text-xl text-fg-muted">
            Coffee and breakfast first, then Pan-Asian lunch and dinner. Every plate is sized for sharing, so you can try more. Prices are in Nepalese rupees (रू).
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {site.menuPdf ? (
              <ButtonLink href={site.menuPdf} variant="secondary" external><Download size={20} aria-hidden="true" strokeWidth={1.75} />Download the PDF menu</ButtonLink>
            ) : null}
            <TodoBlock>PDF menu: set <code>site.menuPdf</code> in <code>src/content/site.ts</code> once the client supplies the file.</TodoBlock>
          </div>
        </Container>
      </section>
      <MenuExplorer items={meta} plates={plates} />
      <JsonLd data={breadcrumbLd([{ name: "Menu", path: "/menu" }])} />
    </>
  );
}
