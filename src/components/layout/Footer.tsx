import { allNav, legalNav } from "@/content/nav";
import { formatTime, outletList } from "@/content/outlets";
import { site } from "@/content/site";
import { NewsletterForm } from "../forms/NewsletterForm";
import { TrackedLink } from "../ui/TrackedLink";
import { Wordmark } from "../ui/Wordmark";
import { CookieSettingsButton } from "./CookieSettings";
import Link from "next/link";

export function Footer() {
  const socials = Object.entries(site.social).filter(([, v]) => !!v) as [string, string][];
  return (
    <footer className="theme-dark paper bg-surface text-fg">
      <div className="container-page grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Wordmark light />
          <p className="mt-6 max-w-md font-display text-3xl leading-tight text-accent">{site.tagline}</p>
          <p className="mt-4 max-w-md text-fg-muted">{site.description}</p>
          <div className="mt-10 max-w-md">
            <h2 className="font-display text-2xl">News from both cities</h2>
            <div className="mt-4"><NewsletterForm compact /></div>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
          {outletList.map((o) => (
            <section key={o.slug} aria-labelledby={`f-${o.slug}`}>
              <h2 id={`f-${o.slug}`} className="font-display text-2xl text-accent">{o.city}</h2>
              <address className="mt-3 not-italic text-fg">
                {o.streetAddress ?? o.locality}
                <br />
                {o.region ? `${o.region}, Nepal` : "Nepal"}
              </address>
              <p className="mt-3">
                {o.hours[0].days.length === 7 ? "Daily" : o.hours[0].days.join(", ")}
                <br />
                <span className="tabular">{formatTime(o.hours[0].opens)} – {formatTime(o.hours[0].closes)}</span>
              </p>
              <p className="mt-3">
                <TrackedLink href={`tel:${o.phoneTel}`} event="call_click" params={{ outlet: o.slug, place: "footer" }} className="tabular inline-flex min-h-11 items-center underline underline-offset-4">{o.phone}</TrackedLink>
              </p>
              <p><Link href={`/locations/${o.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Visit {o.city}</Link></p>
            </section>
          ))}
          <nav aria-label="Footer" className="sm:col-span-2 lg:col-span-1">
            <h2 className="font-display text-2xl text-accent">Explore</h2>
            <ul className="mt-3">
              {allNav.map((n) => (
                <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{n.label}</Link></li>
              ))}
              {socials.map(([k, v]) => (
                <li key={k}><a href={v} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center capitalize underline-offset-4 hover:underline">{k}<span className="sr-only"> (opens in a new tab)</span></a></li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-base sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. Kathmandu and Pokhara, Nepal.</p>
          <ul className="flex flex-wrap items-center gap-x-6">
            {legalNav.map((n) => (
              <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{n.label}</Link></li>
            ))}
            <li><CookieSettingsButton className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" /></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
