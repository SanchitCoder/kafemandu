import type { OutletSlug } from "@/content/outlets";
import { outlets } from "@/content/outlets";

/** Click-to-chat link. With no number configured it opens WhatsApp's contact picker with the text prefilled. */
export function waLink(number: string | null, text: string): string {
  const q = `text=${encodeURIComponent(text)}`;
  return number ? `https://wa.me/${number}?${q}` : `https://wa.me/?${q}`;
}

export interface ReservationSummary {
  outlet: OutletSlug; name: string; date: string; time: string; partySize: number | string; phone?: string; notes?: string;
}

export function reservationMessage(r: ReservationSummary): string {
  const city = outlets[r.outlet].city;
  const date = new Date(`${r.date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return [
    `Hello Kafemandu ${city}, I would like to confirm a table.`,
    `Name: ${r.name}`, `Date: ${date}`, `Time: ${r.time}`, `Guests: ${r.partySize}`,
    r.notes ? `Notes: ${r.notes}` : "",
  ].filter(Boolean).join("\n");
}

export const franchiseMessage = (name?: string) =>
  `Hello Kafemandu, I am interested in a franchise${name ? ` (${name})` : ""}. Could we speak?`;
export const generalMessage = (city: string) => `Hello Kafemandu ${city}, I have a question.`;
export const careerMessage = (role?: string) => `Hello Kafemandu, I would like to ask about ${role ? `the ${role} role` : "working with you"}.`;
