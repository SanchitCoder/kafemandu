import { site, type DayPartId } from "@/content/site";

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Hour/minute in Asia/Kathmandu (UTC+5:45) using Intl, so no manual offset arithmetic. */
export function kathmanduNow(date = new Date()): { minutes: number; ymd: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "0";
  return { minutes: Number(get("hour")) * 60 + Number(get("minute")), ymd: `${get("year")}-${get("month")}-${get("day")}` };
}

export function getDayPart(date = new Date()): DayPartId {
  const { minutes } = kathmanduNow(date);
  const { morning, afternoon, evening } = site.dayParts;
  if (minutes >= toMinutes(evening.from) || minutes < toMinutes(morning.from)) return "evening";
  if (minutes >= toMinutes(afternoon.from)) return "afternoon";
  return "morning";
}

export const dayOrder: DayPartId[] = ["morning", "afternoon", "evening"];

/** Reservation time slots (HH:MM) between opening and the last seating. */
export function reservationSlots(opens: string, closes: string): string[] {
  const step = site.reservations.stepMinutes;
  const start = toMinutes(opens);
  const end = toMinutes(closes) - site.reservations.lastSeatingBeforeClose;
  const out: string[] = [];
  for (let t = start; t <= end; t += step) out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  return out;
}

/** YYYY-MM-DD for today (Kathmandu) + n days. */
export function kathmanduDatePlus(days: number): string {
  const { ymd } = kathmanduNow();
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayKey(ymd: string): "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su" {
  const d = new Date(`${ymd}T00:00:00Z`).getUTCDay();
  return (["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const)[d];
}
