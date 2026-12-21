"use client";

import { Clock, Phone } from "lucide-react";
import { formatTime, outlets } from "@/content/outlets";
import { track } from "@/lib/analytics";
import { useCity } from "@/providers/Providers";

/** Right-hand panel on /reserve: follows the selected outlet; the phone and hours are always one glance away. */
export function ReserveAside() {
  const { city } = useCity();
  const o = outlets[city];
  return (
    <div className="theme-stone paper rounded-3xl bg-surface p-8 text-fg lg:sticky lg:top-28">
      <h2 className="font-display text-3xl text-accent">{o.city}</h2>
      <ul className="mt-6 space-y-5 text-lg">
        <li className="flex gap-4"><Clock size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" strokeWidth={1.75} />
          <span>{o.hours[0].days.length === 7 ? "Every day" : ""}<br /><span className="tabular font-semibold">{formatTime(o.hours[0].opens)} – {formatTime(o.hours[0].closes)}</span></span></li>
        <li className="flex gap-4"><Phone size={24} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" strokeWidth={1.75} />
          <a href={`tel:${o.phoneTel}`} onClick={() => track("call_click", { outlet: city, place: "reserve-aside" })} className="tabular inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{o.phone}</a></li>
      </ul>
      <hr className="my-7 border-line" />
      <h3 className="font-display text-2xl">How it works</h3>
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg marker:font-semibold marker:text-accent">
        <li>Send your request with the form.</li>
        <li>We confirm by phone, email or WhatsApp.</li>
        <li>For parties above 12, or anything unusual, please call us.</li>
      </ol>
    </div>
  );
}
