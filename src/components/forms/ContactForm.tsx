"use client";

import { contactPage } from "@/content/contact";
import { outletList } from "@/content/outlets";
import { CheckboxField, Honeypot, SelectField, TextareaField, TextField } from "./fields";
import { ConsentLabel, ErrorSummary, SubmitButton, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";

const labels: Record<string, string> = { topic: "Topic", name: "Name", email: "Email", phone: "Phone", message: "Message", consent: "Consent" };

export function ContactForm() {
  const { bindForm, bindSummary, ...form } = useLeadForm({ type: "contact", event: "contact_submit" });
  const { errors } = form;
  if (form.status === "success") return <SuccessPanel title="Thank you. Your message is with us."><p>We will reply as soon as we can.</p></SuccessPanel>;
  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative space-y-7" aria-label="Contact us">
      <ErrorSummary ref={bindSummary} errors={errors} labels={labels} />
      <Honeypot />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <SelectField label="What is this about?" name="topic" required placeholder="Choose" defaultValue="" options={contactPage.topics} error={errors.topic} />
        <SelectField label="Which outlet?" name="outlet" placeholder="Either / not sure" defaultValue="" options={outletList.map((o) => ({ value: o.slug, label: o.city }))} error={errors.outlet} />
      </div>
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
      </div>
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />
      <TextareaField label="Your message" name="message" required error={errors.message} />
      <CheckboxField name="consent" error={errors.consent}><ConsentLabel what="to reply to this message" /></CheckboxField>
      {form.status === "error" && <SubmitError message={form.message ?? ""} fallback />}
      <SubmitButton submitting={form.submitting}>Send message</SubmitButton>
    </form>
  );
}
