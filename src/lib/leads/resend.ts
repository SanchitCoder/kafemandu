import { serverEnv } from "../env";
import { leadHtml, leadSubject, leadText, type LeadEnvelope } from "./summary";

/** Backup email notification via Resend (REST — no SDK dependency). */
export const resendConfigured = () => !!serverEnv.resendKey() && serverEnv.notifyEmail().length > 0;

export async function sendResend(e: LeadEnvelope): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${serverEnv.resendKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: serverEnv.resendFrom(),
      to: serverEnv.notifyEmail(),
      reply_to: e.lead.email,
      subject: leadSubject(e),
      text: leadText(e),
      html: leadHtml(e),
      ...(e.attachment ? { attachments: [{ filename: e.attachment.filename, content: e.attachment.base64 }] } : {}),
      ...(e.priority === "high" ? { headers: { "X-Priority": "1", Importance: "high" } } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`resend responded ${res.status}`);
}
