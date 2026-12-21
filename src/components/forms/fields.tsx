"use client";

import { AlertCircle } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const control =
  "block w-full min-h-12 rounded-xl border-2 border-[rgb(27_20_17/0.55)] bg-white px-4 py-3 text-[1.0625rem] text-ink placeholder:text-umber/80 focus:border-maroon";

export function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-base font-semibold text-accent">
      <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />
      <span><span className="sr-only">Error: </span>{children}</span>
    </p>
  );
}

function Shell({ id, label, hint, error, required, children, className }: { id: string; label: string; hint?: string; error?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-base font-semibold text-fg">
        {label}
        {required ? <span aria-hidden="true" className="text-accent"> *</span> : <span className="font-normal text-fg-muted"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mb-2 text-base text-fg-muted">{hint}</p>}
      {children}
      {error && <ErrorText id={`${id}-err`}>{error}</ErrorText>}
    </div>
  );
}

const describe = (id: string, hint?: string, error?: string) => [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;

type BaseProps = { label: string; hint?: string; error?: string; required?: boolean; className?: string };

export function TextField({ label, hint, error, required, className, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input id={id} required={false} aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, hint, error)} className={control} {...rest} />
    </Shell>
  );
}

export function TextareaField({ label, hint, error, required, className, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea id={id} rows={4} aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, hint, error)} className={cn(control, "resize-y")} {...rest} />
    </Shell>
  );
}

export function SelectField({ label, hint, error, required, className, options, placeholder, ...rest }: BaseProps & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[]; placeholder?: string }) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <select id={id} aria-required={required} aria-invalid={!!error} aria-describedby={describe(id, hint, error)} className={cn(control, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 fill=%22none%22 stroke=%22%231b1411%22 stroke-width=%222%22 stroke-linecap=%22round%22><path d=%22M5 8l5 5 5-5%22/></svg>')] bg-[length:20px] bg-[right_1rem_center] bg-no-repeat pr-11")} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Shell>
  );
}

export function CheckboxField({ name, children, error, className }: { name: string; children: ReactNode; error?: string; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input id={id} type="checkbox" name={name} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className="mt-1 size-6 shrink-0 cursor-pointer rounded border-2 border-[rgb(27_20_17/0.55)] accent-maroon" />
        <label htmlFor={id} className="cursor-pointer text-base text-fg">{children}</label>
      </div>
      {error && <ErrorText id={`${id}-err`}>{error}</ErrorText>}
    </div>
  );
}

/** Large, clearly labelled choice buttons (radio semantics) — used for Yes/No and outlet choice. */
export function ChoiceGroup({ name, legend, options, value, onChange, error, required, className }: { name: string; legend: string; options: { value: string; label: string }[]; value: string; onChange?: (v: string) => void; error?: string; required?: boolean; className?: string }) {
  const id = useId();
  return (
    <fieldset className={className} aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="mb-1.5 text-base font-semibold text-fg">
        {legend}
        {required && <span aria-hidden="true" className="text-accent"> *</span>}
      </legend>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <label key={o.value} className={cn("inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 px-5 font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-maroon", value === o.value ? "border-maroon bg-maroon text-white" : "border-[rgb(27_20_17/0.55)] bg-white text-ink hover:border-maroon")}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange?.(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      {error && <ErrorText id={`${id}-err`}>{error}</ErrorText>}
    </fieldset>
  );
}

/** Honeypot — invisible to people and assistive tech, tempting to bots. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website (leave blank)
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
