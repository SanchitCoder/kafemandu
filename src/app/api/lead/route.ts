import { NextResponse, type NextRequest } from "next/server";
import { cvRules } from "@/content/jobs";
import { outlets, type OutletSlug } from "@/content/outlets";
import { site } from "@/content/site";
import { deliverLead } from "@/lib/leads/deliver";
import type { Attachment, LeadEnvelope } from "@/lib/leads/summary";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { fieldErrors, leadSchema, priorityByType } from "@/lib/schema";
import { kathmanduDatePlus, reservationSlots, weekdayKey } from "@/lib/time";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY = cvRules.maxBytes + 512 * 1024; // CV + form fields overhead
const json = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Magic-byte check so a renamed .exe can't pass as a CV. */
function sniffCv(buf: Uint8Array, ext: string): boolean {
  const startsWith = (...b: number[]) => b.every((v, i) => buf[i] === v);
  if (ext === ".pdf") return startsWith(0x25, 0x50, 0x44, 0x46, 0x2d); // %PDF-
  if (ext === ".doc") return startsWith(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1); // OLE2
  if (ext === ".docx") return startsWith(0x50, 0x4b, 0x03, 0x04); // ZIP container
  return false;
}

export async function POST(req: NextRequest) {
  // 1. Same-origin only (basic CSRF/abuse guard).
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return json({ ok: false, code: "forbidden" }, 403);
    } catch { return json({ ok: false, code: "forbidden" }, 403); }
  }

  // 2. Size cap, then rate limit.
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BODY) return json({ ok: false, code: "too_large", message: "That upload is too large. Files must be 5 MB or smaller." }, 413);
  const rl = await rateLimit(`lead:${clientIp(req.headers)}`, 8, 600);
  if (!rl.ok) return json({ ok: false, code: "rate_limited", message: "Too many requests. Please try again in a few minutes." }, 429);

  // 3. Parse JSON or multipart.
  let raw: Record<string, unknown> = {};
  let cv: File | null = null;
  try {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("multipart/form-data")) {
      const fd = await req.formData();
      for (const [k, v] of fd.entries()) {
        if (v instanceof File) { if (k === "cv" && v.size > 0) cv = v; } else raw[k] = v;
      }
      if (raw.consent === "true" || raw.consent === "on") raw.consent = true;
    } else {
      raw = (await req.json()) as Record<string, unknown>;
    }
  } catch {
    return json({ ok: false, code: "bad_request", message: "We couldn't read that request." }, 400);
  }

  // 4. Spam traps: honeypot + minimum fill time. Answer "ok" so bots learn nothing.
  const ts = Number(raw._ts);
  const spam = (typeof raw.website === "string" && raw.website.trim() !== "") || !Number.isFinite(ts) || Date.now() - ts < 2500 || Date.now() - ts > 86_400_000;
  if (spam) return json({ ok: true });

  // 5. Validate.
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) return json({ ok: false, code: "invalid", errors: fieldErrors(parsed.error.issues) }, 422);
  const lead = parsed.data;

  // 6. Business rules.
  if (lead.type === "reservation") {
    const outlet = outlets[lead.outlet as OutletSlug];
    const today = kathmanduDatePlus(0);
    const max = kathmanduDatePlus(site.reservations.bookAheadDays);
    if (lead.date < today || lead.date > max) return json({ ok: false, code: "invalid", errors: { date: "Please choose a date from today onwards." } }, 422);
    const wd = weekdayKey(lead.date);
    const hrs = outlet.hours.find((h) => h.days.includes(wd));
    if (!hrs) return json({ ok: false, code: "invalid", errors: { date: "We are closed that day. Please choose another." } }, 422);
    if (!reservationSlots(hrs.opens, hrs.closes).includes(lead.time)) return json({ ok: false, code: "invalid", errors: { time: "Please choose a time within opening hours." } }, 422);
  }

  let attachment: Attachment | undefined;
  if (lead.type === "career") {
    if (!cv) return json({ ok: false, code: "invalid", errors: { cv: "Please attach your CV." } }, 422);
    const ext = cv.name.slice(cv.name.lastIndexOf(".")).toLowerCase();
    if (!cvRules.extensions.includes(ext)) return json({ ok: false, code: "invalid", errors: { cv: `Please upload a ${cvRules.label}.` } }, 422);
    if (cv.size > cvRules.maxBytes) return json({ ok: false, code: "invalid", errors: { cv: "That file is over 5 MB. Please attach a smaller one." } }, 422);
    const buf = new Uint8Array(await cv.arrayBuffer());
    if (!sniffCv(buf, ext)) return json({ ok: false, code: "invalid", errors: { cv: "That file doesn't look like a valid PDF or Word document." } }, 422);
    attachment = {
      filename: cv.name.replace(/^.*[\\/]/, "").replace(/[^\w.\- ]/g, "_").slice(0, 100),
      contentType: ext === ".pdf" ? "application/pdf" : ext === ".doc" ? "application/msword" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      size: cv.size,
      base64: Buffer.from(buf).toString("base64"),
    };
  }

  // 7. Deliver.
  const envelope: LeadEnvelope = { lead, priority: priorityByType[lead.type], receivedAt: new Date().toISOString(), attachment };
  const result = await deliverLead(envelope);
  switch (result.status) {
    case "delivered":
    case "dev-log":
      return json({ ok: true, mode: result.status });
    case "unconfigured":
      return json({ ok: false, code: "unconfigured", message: "Online submissions aren't connected yet. Please use WhatsApp or call us instead." }, 503);
    case "failed":
      return json({ ok: false, code: "delivery_failed", message: "We couldn't send that just now. Please try again, or use WhatsApp or call us." }, 502);
  }
}

export function GET() {
  return json({ ok: false, code: "method_not_allowed" }, 405);
}
