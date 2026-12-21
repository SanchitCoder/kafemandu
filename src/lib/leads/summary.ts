import { outlets, type OutletSlug } from "@/content/outlets";
import type { Lead } from "../schema";

export interface Attachment { filename: string; contentType: string; size: number; base64: string }
export interface LeadEnvelope {
  lead: Lead;
  priority: "high" | "normal" | "low";
  receivedAt: string;
  attachment?: Attachment;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Human-readable label/value pairs for a lead (used by email + CRM description). */
export function leadFields(l: Lead): [string, string][] {
  const rows: [string, string | undefined][] = [["Type", l.type]];
  switch (l.type) {
    case "reservation":
      rows.push(["Outlet", outlets[l.outlet as OutletSlug]?.city], ["Date", l.date], ["Time", l.time], ["Party size", String(l.partySize)], ["Name", l.name], ["Phone", l.phone], ["Email", l.email], ["Notes", l.notes]);
      break;
    case "franchise":
      rows.push(["Name", l.name], ["Phone", l.phone], ["Email", l.email], ["City / region", l.location], ["Profession / business", l.profession], ["Investment range", l.investment], ["Property available", l.property], ["Timeline", l.timeline], ["Message", l.message]);
      break;
    case "career":
      rows.push(["Role", l.roleTitle ?? l.roleId], ["Name", l.name], ["Phone", l.phone], ["Email", l.email], ["Message", l.message]);
      break;
    case "newsletter":
      rows.push(["Email", l.email]);
      break;
    case "waitlist":
      rows.push(["Product", l.productId], ["Email", l.email], ["Name", l.name], ["Phone", l.phone]);
      break;
    case "contact":
      rows.push(["Topic", l.topic], ["Outlet", l.outlet ? outlets[l.outlet as OutletSlug]?.city : undefined], ["Name", l.name], ["Email", l.email], ["Phone", l.phone], ["Message", l.message]);
      break;
  }
  return rows.filter((r): r is [string, string] => !!r[1]);
}

export function leadSubject(e: LeadEnvelope): string {
  const l = e.lead;
  const prefix = e.priority === "high" ? "[HIGH] " : "";
  switch (l.type) {
    case "reservation": return `${prefix}Table request: ${l.name}, ${l.partySize} · ${l.date} ${l.time} · ${outlets[l.outlet as OutletSlug]?.city}`;
    case "franchise": return `${prefix}Franchise enquiry: ${l.name} (${l.location})`;
    case "career": return `${prefix}Job application: ${l.name} → ${l.roleTitle ?? l.roleId}`;
    case "newsletter": return `Newsletter sign-up: ${l.email}`;
    case "waitlist": return `Waitlist: ${l.email} → ${l.productId}`;
    case "contact": return `Contact (${l.topic}): ${l.name}`;
  }
}

export const leadText = (e: LeadEnvelope) => leadFields(e.lead).map(([k, v]) => `${k}: ${v}`).join("\n");
export const leadHtml = (e: LeadEnvelope) =>
  `<table cellpadding="6" style="font-family:system-ui,sans-serif;font-size:15px;border-collapse:collapse">${leadFields(e.lead)
    .map(([k, v]) => `<tr><td style="color:#5a473d;vertical-align:top"><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`;
