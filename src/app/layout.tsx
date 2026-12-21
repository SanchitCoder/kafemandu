import type { Metadata, Viewport } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { ActionDock } from "@/components/layout/ActionDock";
import { AnalyticsLoader } from "@/components/layout/AnalyticsLoader";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/content/site";
import { getPublicConfig } from "@/lib/env";
import { organizationLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { Providers } from "@/providers/Providers";

// Display: Fraunces (warm "soft-serif"). Body: Source Sans 3 (humanist, legible at 18px). Self-hosted by next/font.
const fraunces = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--font-fraunces", display: "swap" });
const source = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-source", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  ...pageMeta({ title: `${site.name}: ${site.tagline}`, description: site.description, path: "/", ogTitle: site.tagline }),
};

export const viewport: Viewport = { themeColor: "#7f0d15", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const config = getPublicConfig();
  return (
    <html lang={site.locale} className={`${fraunces.variable} ${source.variable}`}>
      <body className="pb-[4.75rem] lg:pb-0">
        <Providers config={config}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-maroon focus:px-6 focus:py-3 focus:font-semibold focus:text-white">
            Skip to main content
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <ActionDock />
          <ConsentBanner />
          <AnalyticsLoader />
        </Providers>
        <JsonLd data={organizationLd()} />
      </body>
    </html>
  );
}
