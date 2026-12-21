"use client";

import { Calendar, MessageCircle, Phone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatTime, outlets, outletList, type OutletSlug } from "@/content/outlets";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import { kathmanduDatePlus, reservationSlots, weekdayKey } from "@/lib/time";
import { reservationMessage, waLink, type ReservationSummary } from "@/lib/whatsapp";
import { useCity, useConfig } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";
import { CheckboxField, ChoiceGroup, Honeypot, SelectField, TextareaField, TextField } from "./fields";
import { ConsentLabel, ErrorSummary, SubmitButton, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";

const labels: Record<string, string> = { outlet: "Outlet", date: "Date", time: "Time", partySize: "Guests", name: "Name", phone: "Phone", email: "Email", notes: "Notes", consent: "Consent" };

export function ReservationForm() {
  const { city, setCity } = useCity();
  const cfg = useConfig();
  const [date, setDate] = useState("");
  const [bounds, setBounds] = useState<{ min: string; max: string }>({ min: "", max: "" });
  const [done, setDone] = useState<ReservationSummary | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- date bounds depend on the client clock; set after mount so SSR markup matches
  useEffect(() => { setBounds({ min: kathmanduDatePlus(0), max: kathmanduDatePlus(site.reservations.bookAheadDays) }); }, []);

  const outlet = outlets[city];
  const hours = useMemo(() => {
    const h = (date ? outlet.hours.find((x) => x.days.includes(weekdayKey(date))) : null) ?? outlet.hours[0];
    return h;
  }, [date, outlet]);
  const slots = useMemo(() => reservationSlots(hours.opens, hours.closes), [hours]);
  const closedThatDay = !!date && !outlet.hours.some((x) => x.days.includes(weekdayKey(date)));

  const { bindForm, bindSummary, ...form } = useLeadForm({
    type: "reservation",
    event: "reserve_submit",
    extra: () => ({ outlet: city }),
    onSuccess: (v) => setDone({ outlet: city, name: String(v.name), date: String(v.date), time: String(v.time), partySize: String(v.partySize), phone: String(v.phone), notes: v.notes ? String(v.notes) : undefined }),
  });

  if (done) {
    const o = outlets[done.outlet];
    const wa = cfg.whatsapp[done.outlet];
    const nice = new Date(`${done.date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    return (
      <SuccessPanel title="Thank you. We have your request.">
        <p>We will confirm your table shortly. Your request is <strong>not a confirmed booking</strong> until we reply.</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded-2xl bg-cream p-5">
          <dt className="font-semibold">Outlet</dt><dd>{o.city}</dd>
          <dt className="font-semibold">Date</dt><dd>{nice}</dd>
          <dt className="font-semibold">Time</dt><dd>{formatTime(done.time)}</dd>
          <dt className="font-semibold">Guests</dt><dd>{done.partySize}</dd>
          <dt className="font-semibold">Name</dt><dd>{done.name}</dd>
        </dl>
        <div className="flex flex-wrap gap-3">
          {wa ? (
            <ButtonLink href={waLink(wa, reservationMessage(done))} external size="lg" onClick={() => track("whatsapp_click", { outlet: done.outlet, place: "reservation-confirm" })}>
              <MessageCircle size={20} aria-hidden="true" strokeWidth={1.75} />Confirm on WhatsApp
            </ButtonLink>
          ) : (
            <ButtonLink href={`tel:${o.phoneTel}`} size="lg" onClick={() => track("call_click", { outlet: done.outlet, place: "reservation-confirm" })}>
              <Phone size={20} aria-hidden="true" strokeWidth={1.75} />Call {o.city} to confirm
            </ButtonLink>
          )}
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => { setDone(null); form.reset(); setDate(""); }}>Make another request</button>
        </div>
      </SuccessPanel>
    );
  }

  const { errors } = form;
  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative space-y-7" aria-label="Reserve a table">
      <ErrorSummary ref={bindSummary} errors={errors} labels={labels} />
      <Honeypot />

      <ChoiceGroup
        name="outlet" legend="Which outlet?" required value={city} error={errors.outlet}
        options={outletList.map((o) => ({ value: o.slug, label: o.city }))}
        onChange={(v) => setCity(v as OutletSlug)}
      />

      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField
          label="Date" name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)}
          min={bounds.min || undefined} max={bounds.max || undefined} error={errors.date || (closedThatDay ? "We are closed that day. Please choose another." : undefined)}
        />
        <SelectField
          label="Time" name="time" required error={errors.time} placeholder="Choose a time" defaultValue=""
          hint={`${outlet.city}: ${formatTime(hours.opens)} – ${formatTime(hours.closes)}. Last table ${formatTime(slots[slots.length - 1] ?? hours.closes)}.`}
          options={slots.map((s) => ({ value: s, label: formatTime(s) }))}
          key={`${city}-${hours.opens}-${hours.closes}`}
        />
      </div>

      <SelectField
        label="Number of guests" name="partySize" required error={errors.partySize} placeholder="Choose" defaultValue=""
        hint={`For more than ${site.reservations.maxParty} guests, please call us.`}
        options={Array.from({ length: site.reservations.maxParty }, (_, i) => ({ value: String(i + 1), label: i === 0 ? "1 guest" : `${i + 1} guests` }))}
        className="sm:max-w-xs"
      />

      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={errors.phone} hint="We may call or WhatsApp to confirm." />
      </div>
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />
      <TextareaField label="Anything we should know?" name="notes" error={errors.notes} hint="For example a birthday, high chairs, or step-free access." />

      <CheckboxField name="consent" error={errors.consent}><ConsentLabel what="to respond to this table request" /></CheckboxField>

      {form.status === "error" && <SubmitError message={form.message ?? ""} fallback />}
      <SubmitButton submitting={form.submitting}><Calendar size={20} aria-hidden="true" strokeWidth={1.75} />Request this table</SubmitButton>
    </form>
  );
}
