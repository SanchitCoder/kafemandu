"use client";

import { AlertTriangle, CheckCircle2, Phone, MessageCircle } from "lucide-react";
import Link from "next/link";
import { forwardRef, type ReactNode } from "react";
import { outlets } from "@/content/outlets";
import { track } from "@/lib/analytics";
import { generalMessage, waLink } from "@/lib/whatsapp";
import { useCity, useConfig } from "@/providers/Providers";
import { ButtonLink } from "../ui/Button";

/** Summary of problems at the top of a form (focusable, announced by screen readers). */
export const ErrorSummary = forwardRef<HTMLDivElement, { errors: Record<string, string>; labels?: Record<string, string> }>(function ErrorSummary({ errors, labels = {} }, ref) {
  const keys = Object.keys(errors);
  if (!keys.length) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="mb-6 rounded-2xl border-2 border-maroon bg-white p-5">
      <p className="flex items-center gap-2 font-semibold text-maroon"><AlertTriangle size={22} aria-hidden="true" strokeWidth={1.75} /> Please check {keys.length === 1 ? "this field" : `these ${keys.length} fields`}:</p>
      <ul className="mt-2 list-disc space-y-1 pl-9 text-ink">
        {keys.map((k) => <li key={k}><span className="font-semibold">{labels[k] ?? k}:</span> {errors[k]}</li>)}
      </ul>
    </div>
  );
});

export function SubmitError({ message, fallback }: { message: string; fallback?: boolean }) {
  return (
    <div role="alert" className="mt-6 rounded-2xl border-2 border-maroon bg-white p-5 text-ink">
      <p className="flex items-start gap-2 font-semibold text-maroon"><AlertTriangle size={22} className="mt-0.5 shrink-0" aria-hidden="true" strokeWidth={1.75} />{message}</p>
      {fallback && <FallbackContacts />}
    </div>
  );
}

/** When online submission isn't possible, never leave the guest stuck: offer WhatsApp / phone. */
export function FallbackContacts({ message }: { message?: string }) {
  const cfg = useConfig();
  const { city } = useCity();
  const o = outlets[city];
  const wa = cfg.whatsapp[city];
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      {wa && <ButtonLink href={waLink(wa, message ?? generalMessage(o.city))} external variant="secondary" onClick={() => track("whatsapp_click", { outlet: city, place: "form-fallback" })}><MessageCircle size={20} aria-hidden="true" strokeWidth={1.75} />WhatsApp {o.city}</ButtonLink>}
      <ButtonLink href={`tel:${o.phoneTel}`} variant="secondary" onClick={() => track("call_click", { outlet: city, place: "form-fallback" })}><Phone size={20} aria-hidden="true" strokeWidth={1.75} /><span className="tabular">{o.phone}</span></ButtonLink>
    </div>
  );
}

export function SuccessPanel({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" className="rounded-3xl border-2 border-maroon bg-white p-6 sm:p-8">
      <p className="flex items-center gap-3 font-display text-3xl text-maroon"><CheckCircle2 size={32} aria-hidden="true" strokeWidth={1.5} />{title}</p>
      <div className="mt-4 space-y-4 text-lg text-ink">{children}</div>
    </div>
  );
}

export function ConsentLabel({ what }: { what: string }) {
  return (
    <>
      I agree that Kafemandu may use my details {what}, as described in the{" "}
      <Link href="/legal/privacy" className="link-underline" target="_blank">Privacy Policy</Link>.
    </>
  );
}

export function SubmitButton({ submitting, children, size = "lg" }: { submitting: boolean; children: ReactNode; size?: "md" | "lg" }) {
  return (
    <button type="submit" disabled={submitting} className={`btn ${size === "lg" ? "btn-lg" : ""}`}>
      {submitting ? "Sending…" : children}
    </button>
  );
}
