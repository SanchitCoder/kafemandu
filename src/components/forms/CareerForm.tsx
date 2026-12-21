"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { cvRules, type Job } from "@/content/jobs";
import { careersPage } from "@/content/careers";
import { CheckboxField, ErrorText, Honeypot, SelectField, TextareaField, TextField } from "./fields";
import { ConsentLabel, ErrorSummary, SubmitButton, SubmitError, SuccessPanel } from "./FormParts";
import { useLeadForm } from "./useLeadForm";

const labels: Record<string, string> = { roleId: "Role", name: "Name", phone: "Phone", email: "Email", cv: "CV", message: "Message", consent: "Consent" };

export function CareerForm({ roles, defaultRole }: { roles: Pick<Job, "id" | "title">[]; defaultRole?: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState(defaultRole && roles.some((r) => r.id === defaultRole) ? defaultRole : careersPage.generalApplication.id);
  const options = [...roles.map((r) => ({ value: r.id, label: r.title })), { value: careersPage.generalApplication.id, label: careersPage.generalApplication.title }];
  const { bindForm, bindSummary, ...form } = useLeadForm({
    type: "career",
    event: "career_submit",
    extra: () => ({ roleTitle: options.find((o) => o.value === role)?.label }),
  });
  const { errors } = form;

  if (form.status === "success")
    return <SuccessPanel title="Thank you. Your application is in."><p>We will read your CV and be in touch if there is a fit. We keep applications on file.</p></SuccessPanel>;

  return (
    <form ref={bindForm} onSubmit={form.onSubmit} noValidate className="relative space-y-7" aria-label="Job application" id="apply">
      <ErrorSummary ref={bindSummary} errors={errors} labels={labels} />
      <Honeypot />
      <SelectField label="Role" name="roleId" required value={role} onChange={(e) => setRole(e.target.value)} options={options} error={errors.roleId} />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" error={errors.phone} />
      </div>
      <TextField label="Email" name="email" type="email" inputMode="email" required autoComplete="email" error={errors.email} />

      <div>
        <label htmlFor="cv" className="mb-1.5 block text-base font-semibold text-ink">Your CV <span aria-hidden="true" className="text-maroon">*</span></label>
        <p id="cv-hint" className="mb-2 text-base text-umber">{cvRules.label}.</p>
        <label htmlFor="cv" className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-[rgb(27_20_17/0.55)] bg-white px-4 py-3 text-ink focus-within:border-maroon hover:border-maroon">
          <Upload size={22} className="text-maroon" aria-hidden="true" strokeWidth={1.75} />
          <span className="font-semibold">{file ? file.name : "Choose a file"}</span>
          {file && <span className="tabular text-base text-umber">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>}
        </label>
        <input id="cv" name="cv" type="file" accept=".pdf,.doc,.docx" aria-describedby={errors.cv ? "cv-hint cv-err" : "cv-hint"} aria-invalid={!!errors.cv} className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {errors.cv && <ErrorText id="cv-err">{errors.cv}</ErrorText>}
      </div>

      <TextareaField label="A few words about you" name="message" error={errors.message} />
      <CheckboxField name="consent" error={errors.consent}><ConsentLabel what="to consider my application and keep my CV on file" /></CheckboxField>
      {form.status === "error" && <SubmitError message={form.message ?? ""} fallback />}
      <SubmitButton submitting={form.submitting}>Send my application</SubmitButton>
    </form>
  );
}
