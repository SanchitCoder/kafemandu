import { serverEnv } from "../env";
import { leadText, type LeadEnvelope } from "./summary";

/**
 * HubSpot Forms API adapter. One HubSpot form per lead type: HUBSPOT_FORM_ID_<TYPE>.
 * Your HubSpot forms need these fields: firstname, lastname, email, phone, message
 * (the full lead is written to `message`, so no custom properties are required).
 */
const formId = (type: string) => process.env[`HUBSPOT_FORM_ID_${type.toUpperCase()}`]?.trim() || null;

export const hubspotConfigured = (type: string) => !!serverEnv.hubspotPortal() && !!formId(type);

export async function sendHubspot(e: LeadEnvelope): Promise<void> {
  const portal = serverEnv.hubspotPortal()!;
  const l = e.lead;
  const full = "name" in l && l.name ? l.name : "";
  const [first, ...rest] = full.split(" ");
  const fields = [
    { name: "email", value: l.email },
    ...(first ? [{ name: "firstname", value: first }] : []),
    ...(rest.length ? [{ name: "lastname", value: rest.join(" ") }] : []),
    ...("phone" in l && l.phone ? [{ name: "phone", value: l.phone }] : []),
    { name: "message", value: `[${e.priority.toUpperCase()}] ${leadText(e)}` },
  ];
  const res = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${portal}/${formId(l.type)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields, context: { pageName: l.source ?? "kafemandu" }, submittedAt: Date.now() }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`hubspot responded ${res.status}`);
}
