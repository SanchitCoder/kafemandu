/**
 * Open roles. ALL FOUR ARE SAMPLES (`sample: true`) — TODO (client): replace with real roles and the HR email.
 * Each role with `live: true` gets a JobPosting JSON-LD entry on /careers.
 */
import type { OutletSlug } from "./outlets";

export interface Job {
  id: string;
  title: string;
  team: "Café" | "Kitchen" | "Front of house" | "Management";
  outlet: OutletSlug | "any";
  type: "Full-time" | "Part-time";
  summary: string;
  responsibilities: string[];
  /** Appears in JSON-LD. TODO: real dates. */
  datePosted: string;
  validThrough: string;
  live: boolean;
  sample: true;
}

export const jobs: Job[] = [
  { id: "barista", title: "Barista", team: "Café", outlet: "kathmandu", type: "Full-time", summary: "Craft coffee and related drinks and look after the morning guests.", responsibilities: ["Prepare espresso and filter drinks to our standard", "Keep the bar clean and stocked", "Greet guests of every age with warmth"], datePosted: "2026-12-01", validThrough: "2027-03-01", live: true, sample: true },
  { id: "line-cook", title: "Pan-Asian line cook", team: "Kitchen", outlet: "kathmandu", type: "Full-time", summary: "Cook small plates from the wok, steamer and pan for lunch and dinner.", responsibilities: ["Prepare dishes consistently and on time", "Follow food-safety practice", "Help plan prep with the kitchen lead"], datePosted: "2026-12-01", validThrough: "2027-03-01", live: true, sample: true },
  { id: "captain", title: "Service captain", team: "Front of house", outlet: "pokhara", type: "Full-time", summary: "Lead the floor and make every table feel looked after.", responsibilities: ["Welcome and seat guests, including reservations", "Guide guests through a small-plates menu", "Support and coach the floor team"], datePosted: "2026-12-01", validThrough: "2027-03-01", live: true, sample: true },
  { id: "outlet-manager", title: "Outlet manager", team: "Management", outlet: "any", type: "Full-time", summary: "Run an outlet day to day, from first coffee to last course.", responsibilities: ["Lead the team and manage rosters", "Keep standards, cost and guest experience on track", "Report to the leadership team"], datePosted: "2026-12-01", validThrough: "2027-03-01", live: true, sample: true },
];

/** CV rules — enforced again server-side in /api/lead. */
export const cvRules = { maxBytes: 5 * 1024 * 1024, extensions: [".pdf", ".doc", ".docx"], label: "PDF, DOC or DOCX, up to 5 MB" };
