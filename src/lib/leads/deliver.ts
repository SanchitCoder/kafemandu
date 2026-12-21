import { hubspotConfigured, sendHubspot } from "./hubspot";
import { resendConfigured, sendResend } from "./resend";
import type { LeadEnvelope } from "./summary";
import { leadSubject, leadText } from "./summary";
import { sendWebhook, webhookConfigured } from "./webhook";
import { sendZoho, zohoConfigured } from "./zoho";
import { sendReservationConfirmation, whatsappCloudConfigured } from "./whatsapp-cloud";

export type DeliveryResult =
  | { status: "delivered"; via: string[]; failed: string[] }
  | { status: "failed"; via: string[]; failed: string[] }
  | { status: "unconfigured" }
  | { status: "dev-log" };

/**
 * Fan a lead out to every configured destination in parallel.
 * - webhook (primary) → CRM via n8n/Zapier
 * - HubSpot Forms API, Zoho CRM (optional direct adapters)
 * - Resend email (backup)
 * Success = at least one destination accepted it. With nothing configured: dev logs it, prod reports "unconfigured"
 * so the UI can fall back to WhatsApp / phone instead of silently losing the lead.
 */
export async function deliverLead(e: LeadEnvelope): Promise<DeliveryResult> {
  const jobs: { name: string; run: () => Promise<void> }[] = [];
  if (webhookConfigured()) jobs.push({ name: "webhook", run: () => sendWebhook(e) });
  if (hubspotConfigured(e.lead.type)) jobs.push({ name: "hubspot", run: () => sendHubspot(e) });
  if (zohoConfigured()) jobs.push({ name: "zoho", run: () => sendZoho(e) });
  if (resendConfigured()) jobs.push({ name: "email", run: () => sendResend(e) });

  if (jobs.length === 0) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`\n[lead:dev-log] ${leadSubject(e)}  (priority: ${e.priority})\n${leadText(e)}\n${e.attachment ? `attachment: ${e.attachment.filename} (${e.attachment.size} bytes)\n` : ""}`);
      return { status: "dev-log" };
    }
    console.warn("[lead] No lead destination configured (LEAD_WEBHOOK_URL / HUBSPOT_* / ZOHO_* / RESEND_*). Lead not stored.");
    return { status: "unconfigured" };
  }

  const settled = await Promise.allSettled(jobs.map((j) => j.run()));
  const via: string[] = [];
  const failed: string[] = [];
  settled.forEach((r, i) => {
    if (r.status === "fulfilled") via.push(jobs[i].name);
    else { failed.push(jobs[i].name); console.error(`[lead] ${jobs[i].name} failed:`, r.reason instanceof Error ? r.reason.message : r.reason); }
  });

  if (via.length && e.lead.type === "reservation" && whatsappCloudConfigured()) {
    sendReservationConfirmation(e).catch((err) => console.error("[lead] whatsapp-cloud hook failed", err));
  }
  return via.length ? { status: "delivered", via, failed } : { status: "failed", via, failed };
}

/**
 * Non-lead notices (e.g. pre-order started / paid). Goes to the webhook and the backup email only.
 * Uses a loose payload because these are not form leads.
 */
const seen = new Set<string>();
export async function deliverNotice(kind: string, fields: Record<string, string>): Promise<void> {
  const key = `${kind}:${fields.orderId ?? ""}`;
  if (fields.orderId && seen.has(key)) return; // de-dupe page reloads (per instance)
  if (fields.orderId) seen.add(key);
  const { serverEnv } = await import("../env");
  const subject = `[${kind}] ${fields.orderId ?? ""} ${fields.product ?? ""}`.trim();
  const text = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n");
  const tasks: Promise<unknown>[] = [];
  const hook = serverEnv.webhookUrl();
  if (hook) tasks.push(fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: kind, priority: "normal", receivedAt: new Date().toISOString(), data: fields }), signal: AbortSignal.timeout(8000) }));
  if (serverEnv.resendKey() && serverEnv.notifyEmail().length)
    tasks.push(fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${serverEnv.resendKey()}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: serverEnv.resendFrom(), to: serverEnv.notifyEmail(), subject, text }), signal: AbortSignal.timeout(8000) }));
  if (!tasks.length && process.env.NODE_ENV !== "production") console.info(`\n[notice:dev-log] ${subject}\n${text}\n`);
  await Promise.allSettled(tasks);
}
