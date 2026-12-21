import { createHmac } from "node:crypto";
import { serverEnv } from "../env";
import type { LeadEnvelope } from "./summary";
import { site } from "@/content/site";

/** Generic webhook (n8n / Zapier / Make → any CRM). */
export const webhookConfigured = () => !!serverEnv.webhookUrl();

export async function sendWebhook(e: LeadEnvelope): Promise<void> {
  const url = serverEnv.webhookUrl()!;
  const { attachment, lead, ...rest } = e;
  const body = JSON.stringify({
    type: lead.type,
    priority: e.priority,
    receivedAt: e.receivedAt,
    site: site.url,
    source: lead.source ?? null,
    data: lead,
    attachment: attachment ?? null, // { filename, contentType, size, base64 }
    ...(rest.priority === "high" ? { tags: [lead.type, "high-priority"] } : { tags: [lead.type] }),
  });
  const secret = serverEnv.webhookSecret();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(secret ? { "x-kafemandu-signature": createHmac("sha256", secret).update(body).digest("hex") } : {}),
    },
    body,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`webhook responded ${res.status}`);
}
