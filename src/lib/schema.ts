/** Zod schemas for every lead type. Shared by the browser (instant feedback) and /api/lead (the real check). */
import { z } from "zod";
import { outletSlugs } from "@/content/outlets";
import { site } from "@/content/site";

export const leadTypes = ["reservation", "franchise", "career", "newsletter", "waitlist", "contact"] as const;
export type LeadType = (typeof leadTypes)[number];

const name = z.string().trim().min(2, "Please enter your name.").max(80, "That name is too long.");
const email = z.email("Please enter a valid email address.").max(120);
const phone = z.string().trim().regex(/^[+()\d][\d\s().-]{6,19}$/, "Please enter a valid phone number, for example +977 98…");
const optionalPhone = z.union([phone, z.literal("")]).optional();
const outlet = z.enum(outletSlugs as [string, ...string[]], { error: "Please choose an outlet." });
const consent = z.literal(true, { error: "Please tick the box to continue." });
const text = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`);

/** Anti-spam fields every form carries. `website` is a honeypot that real people never see. */
const guard = {
  website: z.string().optional(),
  _ts: z.coerce.number().optional(),
  source: z.string().max(200).optional(),
};

const base = { ...guard };

export const reservationSchema = z.object({
  type: z.literal("reservation"),
  outlet,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Please choose a time."),
  partySize: z.coerce.number().int("Please choose how many guests.").min(1, "Please choose how many guests.").max(site.reservations.maxParty, `For more than ${site.reservations.maxParty} guests, please call us.`),
  name, phone, email,
  notes: text(500).optional(),
  consent,
  ...base,
});

export const franchiseSchema = z.object({
  type: z.literal("franchise"),
  name, phone, email,
  location: text(120).min(2, "Please tell us the city or region."),
  profession: text(120).min(2, "Please tell us your current profession or business."),
  investment: text(60).min(1, "Please choose an option."),
  property: z.enum(["yes", "no"], { error: "Please choose yes or no." }),
  timeline: text(40).min(1, "Please choose a timeline."),
  message: text(1000).optional(),
  consent,
  ...base,
});

export const careerSchema = z.object({
  type: z.literal("career"),
  roleId: text(60).min(1),
  roleTitle: text(120).optional(),
  name, phone, email,
  message: text(1000).optional(),
  consent,
  ...base,
});

export const newsletterSchema = z.object({
  type: z.literal("newsletter"),
  email,
  consent,
  ...base,
});

export const waitlistSchema = z.object({
  type: z.literal("waitlist"),
  productId: text(60).min(1),
  email,
  name: text(80).optional(),
  phone: optionalPhone,
  consent,
  ...base,
});

export const contactSchema = z.object({
  type: z.literal("contact"),
  topic: text(40).min(1, "Please choose a topic."),
  outlet: outlet.optional(),
  name, email,
  phone: optionalPhone,
  message: text(1500).min(5, "Please write a short message."),
  consent,
  ...base,
});

export const leadSchema = z.discriminatedUnion("type", [
  reservationSchema, franchiseSchema, careerSchema, newsletterSchema, waitlistSchema, contactSchema,
]);

export type Lead = z.infer<typeof leadSchema>;
export const schemaByType = {
  reservation: reservationSchema, franchise: franchiseSchema, career: careerSchema,
  newsletter: newsletterSchema, waitlist: waitlistSchema, contact: contactSchema,
} as const;

/** Flatten Zod issues into { fieldName: firstMessage }. */
export function fieldErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "form");
    if (!out[key]) out[key] = i.message;
  }
  return out;
}

export const priorityByType: Record<LeadType, "high" | "normal" | "low"> = {
  franchise: "high", reservation: "normal", career: "normal", contact: "normal", waitlist: "low", newsletter: "low",
};
