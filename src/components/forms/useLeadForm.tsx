"use client";

import { useCallback, useState, type FormEvent } from "react";
import { cvRules } from "@/content/jobs";
import { fieldErrors, schemaByType, type LeadType } from "@/lib/schema";
import { track, type AnalyticsEvent } from "@/lib/analytics";

export type FormStatus = "idle" | "submitting" | "success" | "error";

interface Options {
  type: LeadType;
  event?: AnalyticsEvent;
  /** Extra values not in the DOM (controlled inputs). */
  extra?: () => Record<string, unknown>;
  onSuccess?: (values: Record<string, unknown>) => void;
}

/**
 * Shared submit logic for every lead form:
 * validate in the browser with the same Zod schema the server uses → POST /api/lead → map server errors back to fields.
 */
export function useLeadForm({ type, event, extra, onSuccess }: Options) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [unconfigured, setUnconfigured] = useState(false);
  // When the form was first shown: the server uses it for a minimum-time spam trap.
  const [startedAt, setStartedAt] = useState(() => Date.now());
  // Callback refs (state) rather than ref objects: keeps the returned object free of mutable refs.
  const [formEl, bindForm] = useState<HTMLFormElement | null>(null);
  const [summaryEl, bindSummary] = useState<HTMLDivElement | null>(null);

  const focusFirstError = useCallback((errs: Record<string, string>) => {
    requestAnimationFrame(() => {
      const first = Object.keys(errs)[0];
      const el = first ? (formEl?.elements.namedItem(first) as HTMLElement | RadioNodeList | null) : null;
      const target = el instanceof RadioNodeList ? (el[0] as HTMLElement) : el;
      (target ?? summaryEl)?.focus?.();
    });
  }, [formEl, summaryEl]);

  const onSubmit = useCallback(async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const values: Record<string, unknown> = {};
    let cv: File | null = null;
    fd.forEach((v, k) => {
      if (v instanceof File) { if (k === "cv" && v.size > 0) cv = v; return; }
      values[k] = v;
    });
    // checkbox: present in FormData only when ticked
    form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((c) => { values[c.name] = c.checked; });
    Object.assign(values, extra?.() ?? {});

    const payload = { ...values, type, _ts: startedAt, source: window.location.pathname };
    const parsed = schemaByType[type].safeParse(payload);
    const errs: Record<string, string> = parsed.success ? {} : fieldErrors(parsed.error.issues);

    if (type === "career") {
      const f = cv as File | null;
      if (!f) errs.cv = "Please attach your CV.";
      else if (!cvRules.extensions.some((x) => f.name.toLowerCase().endsWith(x))) errs.cv = `Please upload a ${cvRules.label}.`;
      else if (f.size > cvRules.maxBytes) errs.cv = "That file is over 5 MB. Please attach a smaller one.";
    }
    if (Object.keys(errs).length) {
      setErrors(errs); setStatus("idle"); setMessage(null); focusFirstError(errs);
      return;
    }

    setErrors({}); setMessage(null); setUnconfigured(false); setStatus("submitting");
    try {
      let res: Response;
      if (cv) {
        const body = new FormData();
        Object.entries(payload).forEach(([k, v]) => body.append(k, String(v)));
        body.append("cv", cv);
        res = await fetch("/api/lead", { method: "POST", body });
      } else {
        res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string>; message?: string; code?: string };
      if (res.ok && json.ok) {
        setStatus("success");
        if (event) track(event, { type });
        onSuccess?.(payload);
        return;
      }
      if (res.status === 422 && json.errors) { setErrors(json.errors); setStatus("idle"); focusFirstError(json.errors); return; }
      setUnconfigured(json.code === "unconfigured" || json.code === "delivery_failed");
      setMessage(json.message ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setMessage("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }, [type, event, extra, onSuccess, focusFirstError, startedAt]);

  const reset = useCallback(() => { setStatus("idle"); setErrors({}); setMessage(null); setStartedAt(Date.now()); }, []);
  return { status, errors, message, unconfigured, onSubmit, reset, bindForm, bindSummary, submitting: status === "submitting" };
}
