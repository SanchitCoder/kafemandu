"use client";

import { track } from "@/lib/analytics";
import { CheckboxField, Honeypot, TextField } from "./fields";
import { ConsentLabel, ErrorSummary, SubmitButton, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";

export function WaitlistForm({ productId }: { productId: string }) {
  const { bindForm, bindSummary, ...form } = useLeadForm({ type: "waitlist", extra: () => ({ productId }), onSuccess: () => track("waitlist_join", { product: productId }) });
  const { errors } = form;
  if (form.status === "success") return <SuccessPanel title="You're on the waitlist."><p>We will email you the moment it is available.</p></SuccessPanel>;
  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative space-y-6" aria-label="Join the waitlist">
      <ErrorSummary ref={bindSummary} errors={errors} labels={{ email: "Email", consent: "Consent", phone: "Phone" }} />
      <Honeypot />
      <TextField label="Your name" name="name" autoComplete="name" error={errors.name} />
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />
      <CheckboxField name="consent" error={errors.consent}><ConsentLabel what="to tell me when this product is available" /></CheckboxField>
      {form.status === "error" && <SubmitError message={form.message ?? ""} />}
      <SubmitButton submitting={form.submitting}>Join the waitlist</SubmitButton>
    </form>
  );
}
