import { serverEnv } from "../env";
import { leadText, type LeadEnvelope } from "./summary";

/** Zoho CRM adapter: creates a Lead. Uses a server-side OAuth refresh token. */
export const zohoConfigured = () => !!serverEnv.zoho();

let cached: { token: string; exp: number } | null = null;

async function accessToken(): Promise<string> {
  const z = serverEnv.zoho()!;
  if (cached && cached.exp > Date.now() + 30_000) return cached.token;
  const res = await fetch(`${z.accounts}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: z.refresh, client_id: z.id, client_secret: z.secret, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(8000),
  });
  const j = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!res.ok || !j.access_token) throw new Error(`zoho token ${res.status}`);
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in ?? 3000) * 1000 };
  return cached.token;
}

export async function sendZoho(e: LeadEnvelope): Promise<void> {
  const z = serverEnv.zoho()!;
  const l = e.lead;
  const full = ("name" in l && l.name) || l.email;
  const [first, ...rest] = full.split(" ");
  const record = {
    Last_Name: rest.length ? rest.join(" ") : first,
    ...(rest.length ? { First_Name: first } : {}),
    Email: l.email,
    ...("phone" in l && l.phone ? { Phone: l.phone } : {}),
    Lead_Source: "Website",
    Description: `[${e.priority.toUpperCase()}] ${leadText(e)}`,
  };
  const res = await fetch(`${z.api}/crm/v6/Leads`, {
    method: "POST",
    headers: { Authorization: `Zoho-oauthtoken ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ data: [record] }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`zoho responded ${res.status}`);
}
