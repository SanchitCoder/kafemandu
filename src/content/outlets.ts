/**
 * Outlets. TODO (client): real addresses, map pins, phone + WhatsApp numbers, opening hours.
 * Everything below marked `sample: true` is a STAND-IN so the design can be reviewed;
 * a production build fails while `sample: true` remains (see scripts/check-sample-content.mjs).
 * WhatsApp numbers come from env (WHATSAPP_KATHMANDU / WHATSAPP_POKHARA), never from this file.
 */
import type { ImageKey } from "./images";

export type OutletSlug = "kathmandu" | "pokhara";
export type Weekday = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

export interface Outlet {
  slug: OutletSlug;
  city: string;
  name: string;
  blurb: string;
  /** TODO: street address. null until confirmed. */
  streetAddress: string | null;
  locality: string;
  region: string | null;
  country: "NP";
  /** TODO: exact map pin. null ⇒ the map uses the city search and JSON-LD omits geo. */
  geo: { lat: number; lng: number } | null;
  /** Google Maps search/embed query. */
  mapQuery: string;
  /** Human-readable phone and tel: number. TODO: real numbers. */
  phone: string;
  phoneTel: string;
  /** Opening hours (24h, Asia/Kathmandu). TODO: real hours. */
  hours: { days: Weekday[]; opens: string; closes: string }[];
  /** TODO: price band for JSON-LD, e.g. "रू रू". null ⇒ omitted. */
  priceRange: string | null;
  images: { card: ImageKey; hero: ImageKey; gallery: ImageKey[] };
  /** Sample stand-in contact/hours details — replace and delete this line. */
  sample: true;
}

const allDays: Weekday[] = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export const outlets: Record<OutletSlug, Outlet> = {
  kathmandu: {
    slug: "kathmandu",
    city: "Kathmandu",
    name: "KAFEMANDU Kathmandu",
    blurb: "Coffee at first light, Pan-Asian small plates through the afternoon and into the evening.",
    streetAddress: null,
    locality: "Kathmandu",
    region: "Bagmati Province",
    country: "NP",
    geo: null,
    mapQuery: "Kathmandu, Nepal",
    phone: "+977 1 000 0000",
    phoneTel: "+97710000000",
    hours: [{ days: allDays, opens: "07:00", closes: "22:00" }],
    priceRange: null,
    images: {
      card: "city-kathmandu",
      hero: "city-kathmandu-street",
      gallery: ["interior-wood", "interior-bar", "drink-latte", "lunch-noodle-bowl"],
    },
    sample: true,
  },
  pokhara: {
    slug: "pokhara",
    city: "Pokhara",
    name: "KAFEMANDU Pokhara",
    blurb: "A relaxed table by the lakeside city: breakfast, lunch and dinner, all in small plates.",
    streetAddress: null,
    locality: "Pokhara",
    region: "Gandaki Province",
    country: "NP",
    geo: null,
    mapQuery: "Pokhara, Nepal",
    phone: "+977 61 000 000",
    phoneTel: "+97761000000",
    hours: [{ days: allDays, opens: "07:00", closes: "22:00" }],
    priceRange: null,
    images: {
      card: "city-pokhara",
      hero: "city-pokhara-dusk",
      gallery: ["interior-sunlit", "breakfast-croissant-cup", "dinner-table", "drink-chai"],
    },
    sample: true,
  },
};

export const outletList: Outlet[] = [outlets.kathmandu, outlets.pokhara];
export const outletSlugs = Object.keys(outlets) as OutletSlug[];
export const defaultOutlet: OutletSlug = "kathmandu";

export const dayNames: Record<Weekday, string> = {
  Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday",
};
export const schemaDay: Record<Weekday, string> = {
  Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday",
};

/** "07:00" → "7:00 am" */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Compact summary, e.g. "Daily · 7:00 am – 10:00 pm". */
export function hoursSummary(o: Outlet): string {
  const h = o.hours[0];
  const daily = h.days.length === 7;
  return `${daily ? "Daily" : h.days.join(", ")} · ${formatTime(h.opens)} – ${formatTime(h.closes)}`;
}
