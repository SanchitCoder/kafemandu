/**
 * Central business facts + every TODO the client still owes us.
 * RULE: only facts from the brief live here. Anything unknown is `null` / marked `TODO:`.
 */

export type DayPartId = "morning" | "afternoon" | "evening";

export const site = {
  name: "KAFEMANDU",
  shortName: "Kafemandu",
  /** Canonical origin; override with NEXT_PUBLIC_SITE_URL. TODO: confirm production domain. */
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000",
  locale: "en",
  timeZone: "Asia/Kathmandu",
  currency: "NPR",

  /** TODO: client to choose a tagline. Option 1 is the working tagline. */
  tagline: "From first coffee to last course.",
  taglineOptions: ["From first coffee to last course.", "A table for every hour.", "Small plates. Long days. Everyone welcome."],

  description:
    "KAFEMANDU is an all-day café and Pan-Asian restaurant in Kathmandu and Pokhara: coffee and breakfast in the morning, Pan-Asian small plates for lunch and dinner.",

  /** TODO: logo files not supplied. A temporary typographic wordmark is used and must be replaced. */
  logo: { kind: "wordmark" as const, temporary: true },

  /** TODO: social links not supplied. Leave null to hide. */
  social: { instagram: null as string | null, facebook: null as string | null, tiktok: null as string | null, youtube: null as string | null },

  /** TODO: general contact emails not supplied. */
  email: { general: null as string | null, hr: null as string | null, franchise: null as string | null },

  /** TODO: align cut-offs with the real service times. Times are in Asia/Kathmandu, 24h "HH:MM". */
  dayParts: {
    morning: { label: "Morning", short: "Coffee & breakfast", from: "05:00" },
    afternoon: { label: "Afternoon", short: "Pan-Asian lunch", from: "11:30" },
    evening: { label: "Evening", short: "Pan-Asian dinner", from: "17:00" },
  } satisfies Record<DayPartId, { label: string; short: string; from: string }>,

  /** TODO: client to confirm that these menu fields exist; the Menu page only shows filters for confirmed fields. */
  menuFields: { vegetarian: true, spice: true },

  /** TODO: upload the real PDF menu to /public and set the path (e.g. "/kafemandu-menu.pdf"). */
  menuPdf: null as string | null,

  /** TODO: client video (YouTube/Vimeo/Loom id). Null hides the slot. */
  video: null as null | { provider: "youtube" | "vimeo" | "loom"; id: string; title: string; poster?: string },

  /** Reservations: slot step in minutes and latest seating before closing. */
  reservations: { stepMinutes: 30, lastSeatingBeforeClose: 60, maxParty: 12, bookAheadDays: 60 },

  founderStory: null as string | null, // TODO: optional founder / brand story (About page)
} as const;

export type Site = typeof site;
