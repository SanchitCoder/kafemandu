"use client";

import { useState } from "react";
import { franchisePage } from "@/content/franchise";
import { CheckboxField, ChoiceGroup, Honeypot, SelectField, TextareaField, TextField } from "./fields";
import { ConsentLabel, ErrorSummary, SubmitButton, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";
import { ButtonLink } from "../ui/Button";
import { franchiseMessage, waLink } from "@/lib/whatsapp";
import { useConfig } from "@/providers/Providers";

const labels: Record<string, string> = { name: "Name", phone: "Phone", email: "Email", location: "City / region", profession: "Profession or business", investment: "Investment range", property: "Property available", timeline: "Timeline", message: "Message", consent: "Consent" };

export function FranchiseForm() {
  const [property, setProperty] = useState("");
  const [name, setName] = useState("");
  const cfg = useConfig();
  const { bindForm, bindSummary, ...form } = useLeadForm({ type: "franchise", event: "franchise_submit", extra: () => ({ property }), onSuccess: (v) => setName(String(v.name ?? "")) });
  const { errors } = form;

  if (form.status === "success") {
    const wa = cfg.whatsapp.kathmandu;
    return (
      <SuccessPanel title="Thank you. Your enquiry is with us.">
        <p>A member of the team will read it and get back to you{name ? `, ${name.split(" ")[0]}` : ""}. We treat franchise enquiries as a priority.</p>
        {wa && <ButtonLink href={waLink(wa, franchiseMessage(name))} external variant="secondary">Message us on WhatsApp too</ButtonLink>}
      </SuccessPanel>
    );
  }

  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative space-y-7" aria-label="Franchise enquiry" id="enquire">
      <ErrorSummary ref={bindSummary} errors={errors} labels={labels} />
      <Honeypot />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={errors.phone} />
      </div>
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="City or region you would like to open in" name="location" required error={errors.location} />
        <TextField label="Your current profession or business" name="profession" required error={errors.profession} />
      </div>
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <SelectField label="Investment range" name="investment" required error={errors.investment} placeholder="Choose" defaultValue="" options={franchisePage.investmentRanges} />
        <SelectField label="When would you like to start?" name="timeline" required error={errors.timeline} placeholder="Choose" defaultValue="" options={franchisePage.timelines} />
      </div>
      <ChoiceGroup name="property" legend="Do you already have a property available?" required value={property} onChange={setProperty} error={errors.property} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
      <TextareaField label="Anything else you would like us to know?" name="message" error={errors.message} />
      <CheckboxField name="consent" error={errors.consent}><ConsentLabel what="to respond to this franchise enquiry" /></CheckboxField>
      {form.status === "error" && <SubmitError message={form.message ?? ""} fallback />}
      <SubmitButton submitting={form.submitting}>Send my enquiry</SubmitButton>
    </form>
  );
}
