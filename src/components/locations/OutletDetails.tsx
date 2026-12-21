import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { dayNames, formatTime, type Outlet } from "@/content/outlets";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { ButtonLink } from "../ui/Button";
import { TrackedLink } from "../ui/TrackedLink";

export function HoursList({ outlet }: { outlet: Outlet }) {
  return (
    <ul className="space-y-1">
      {outlet.hours.map((h, i) => (
        <li key={i} className="flex flex-wrap justify-between gap-x-6">
          <span>{h.days.length === 7 ? "Every day" : h.days.map((d) => dayNames[d]).join(", ")}</span>
          <span className="tabular font-semibold">{formatTime(h.opens)} – {formatTime(h.closes)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Address, hours, phone and WhatsApp for one outlet. `whatsapp` is the configured number (or null). */
export function OutletDetails({ outlet, whatsapp }: { outlet: Outlet; whatsapp: string | null }) {
  const row = "flex gap-4";
  return (
    <div className="space-y-6 text-lg">
      <div className={row}>
        <MapPin size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" strokeWidth={1.75} />
        <address className="not-italic">
          {outlet.streetAddress ?? <span>Full address to be confirmed</span>}
          <br />{outlet.locality}{outlet.region ? `, ${outlet.region}` : ""}, Nepal
        </address>
      </div>
      <div className={row}>
        <Clock size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" strokeWidth={1.75} />
        <div className="w-full max-w-sm"><HoursList outlet={outlet} /></div>
      </div>
      <div className={row}>
        <Phone size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" strokeWidth={1.75} />
        <TrackedLink href={`tel:${outlet.phoneTel}`} event="call_click" params={{ outlet: outlet.slug, place: "outlet-details" }} className="tabular inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{outlet.phone}</TrackedLink>
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <ButtonLink href={`/reserve?outlet=${outlet.slug}`} size="lg">Reserve in {outlet.city}</ButtonLink>
        {whatsapp && (
          <TrackedLink href={waLink(whatsapp, generalMessage(outlet.city))} target="_blank" rel="noopener noreferrer" event="whatsapp_click" params={{ outlet: outlet.slug, place: "outlet-details" }} className="btn btn-secondary btn-lg">
            <MessageCircle size={20} aria-hidden="true" strokeWidth={1.75} />WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </TrackedLink>
        )}
      </div>
    </div>
  );
}
