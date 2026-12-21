"use client";

import { useState } from "react";
import { formatNpr } from "@/content/menu";
import { fieldErrors } from "@/lib/schema";
import { z } from "zod";
import { Honeypot, SelectField, TextField } from "./fields";
import { ErrorSummary, SubmitButton, SubmitError } from "./FormParts";

const clientSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.email("Please enter a valid email address."),
  phone: z.string().trim().regex(/^[+()\d][\d\s().-]{6,19}$/, "Please enter a valid phone number."),
});

/** Pre-order checkout starter. Price and availability are decided by the server; this form never sends a price. */
export function PreorderForm({ productId, unitPrice, providers }: { productId: string; unitPrice: number; providers: { id: string; label: string }[] }) {
  const [qty, setQty] = useState(1);
  const [provider, setProvider] = useState(providers[0]?.id ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? "") };
    const parsed = clientSchema.safeParse(v);
    if (!parsed.success) { setErrors(fieldErrors(parsed.error.issues)); return; }
    setErrors({}); setMessage(null); setBusy(true);
    try {
      const res = await fetch("/api/payments/initiate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, provider, productId, quantity: qty, website: fd.get("website") ?? "" }) });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        if (j.errors) setErrors(j.errors);
        else setMessage(j.message ?? "We couldn't start the payment.");
        setBusy(false);
        return;
      }
      if (j.kind === "redirect") { window.location.href = j.url; return; }
      if (j.kind === "form") {
        // eSewa: signed form POST to the provider
        const f = document.createElement("form");
        f.method = "POST"; f.action = j.action;
        Object.entries(j.fields as Record<string, string>).forEach(([k, val]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = val; f.appendChild(i); });
        document.body.appendChild(f); f.submit();
      }
    } catch {
      setMessage("We couldn't reach the server. Please try again."); setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6" aria-label="Pre-order">
      <ErrorSummary errors={errors} labels={{ name: "Name", email: "Email", phone: "Phone" }} />
      <Honeypot />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <SelectField label="Quantity" name="quantity" required value={String(qty)} onChange={(e) => setQty(Number(e.target.value))} options={Array.from({ length: 10 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))} />
        {providers.length > 1 ? (
          <SelectField label="Pay with" name="provider" required value={provider} onChange={(e) => setProvider(e.target.value)} options={providers.map((p) => ({ value: p.id, label: p.label }))} />
        ) : (
          <p className="self-end pb-3 text-lg">Pay with <strong>{providers[0]?.label}</strong></p>
        )}
      </div>
      <TextField label="Your name" name="name" required autoComplete="name" error={errors.name} />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <TextField label="Email" name="email" type="email" required autoComplete="email" error={errors.email} />
        <TextField label="Phone" name="phone" type="tel" required autoComplete="tel" error={errors.phone} />
      </div>
      <p className="price text-2xl font-semibold text-fg">Total: {formatNpr(unitPrice * qty)}</p>
      {message && <SubmitError message={message} />}
      <SubmitButton submitting={busy}>Continue to payment</SubmitButton>
      <p className="text-base text-fg-muted">You will be sent to {providers.map((p) => p.label).join(" or ")} to pay. Your order is only confirmed once the payment provider verifies it.</p>
    </form>
  );
}
