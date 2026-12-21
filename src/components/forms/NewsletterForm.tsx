"use client";

import { ArrowRight } from "lucide-react";
import { CheckboxField, Honeypot, TextField } from "./fields";
import { ConsentLabel, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";

export function NewsletterForm({ compact }: { compact?: boolean }) {
  const { bindForm, ...form } = useLeadForm({ type: "newsletter", event: "newsletter_submit" });
  const { errors } = form;
  if (form.status === "success")
    return <SuccessPanel title="You're on the list."><p>Thank you. We will only write when we have something to say.</p></SuccessPanel>;
  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative" aria-label="Newsletter sign-up">
      <Honeypot />
      <div className={compact ? "space-y-4" : "flex flex-col gap-4 sm:flex-row sm:items-start"}>
        <TextField label="Email address" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} className="flex-1" />
        <button type="submit" disabled={form.submitting} className={`btn ${compact ? "" : "sm:mt-[1.875rem]"}`}>
          {form.submitting ? "Sending…" : <>Subscribe <ArrowRight size={18} aria-hidden="true" strokeWidth={1.75} /></>}
        </button>
      </div>
      <CheckboxField name="consent" error={errors.consent} className="mt-4"><span className="text-fg"><ConsentLabel what="to send me news by email" /></span></CheckboxField>
      {form.status === "error" && <SubmitError message={form.message ?? ""} />}
    </form>
  );
}
