/** Home page copy. Edit freely — no layout lives here. */
import type { ImageKey } from "./images";
import type { DayPartId } from "./site";

export const heroParts: Record<
  DayPartId,
  { eyebrow: string; title: string; body: string; image: ImageKey; note: string }
> = {
  morning: {
    eyebrow: "Morning · Coffee & breakfast",
    title: "Begin with a good cup.",
    body: "Coffee, and a breakfast of small plates, taken slowly. Order a few and share them across the table.",
    image: "hero-morning",
    note: "Coffee & breakfast",
  },
  afternoon: {
    eyebrow: "Afternoon · Pan-Asian lunch",
    title: "A lunch worth lingering over.",
    body: "Pan-Asian small plates, brought to the table as they are ready. Try more, share more.",
    image: "hero-afternoon",
    note: "Pan-Asian lunch",
  },
  evening: {
    eyebrow: "Evening · Pan-Asian dinner",
    title: "Dinner, one small plate at a time.",
    body: "A calm table for every generation: colleagues, families, grandparents. Pan-Asian plates sized for sharing.",
    image: "hero-evening",
    note: "Pan-Asian dinner",
  },
};

export const dayStory = {
  eyebrow: "A day at Kafemandu",
  title: "From first coffee to last course.",
  periods: [
    { id: "morning" as const, numeral: "I", label: "Morning", line: "First light, first cup.", body: "Coffee and breakfast, ready when the day begins.", image: "story-morning" as ImageKey },
    { id: "afternoon" as const, numeral: "II", label: "Afternoon", line: "Lunch, shared.", body: "Pan-Asian small plates for the table. Order a few, then a few more.", image: "story-afternoon" as ImageKey },
    { id: "evening" as const, numeral: "III", label: "Evening", line: "Dinner, unhurried.", body: "Plates in the middle of the table, and no one rushed.", image: "story-evening" as ImageKey },
  ],
  final: { numeral: "IV", label: "Your table", line: "Reserve your table.", body: "Tell us the city, the day and the time, and we will hold it." },
};

export const usps = {
  eyebrow: "Why Kafemandu",
  title: "A whole day at one table.",
  items: [
    { n: "01", title: "Small plates, so you can try more.", body: "Portions are sized for sharing and sampling. Order across the menu rather than committing to a single dish." },
    { n: "02", title: "A table for every age.", body: "Grandparents, executives and children at the same table: comfortable, calm and easy to order from." },
    { n: "03", title: "Honest value.", body: "Fair pricing for the quality on the plate, in a room worth settling into." },
  ],
};

export const platesSection = {
  eyebrow: "Small plates",
  title: "Start with a few.",
  body: "Our plates are made to be shared. Pick one from each part of the day, or build a whole table.",
};

export const citiesSection = {
  eyebrow: "Two cities",
  title: "Kathmandu and Pokhara.",
  body: "The same all-day table in two cities. Choose yours.",
};

export const gallerySection = { eyebrow: "At the table", title: "Morning light to candlelight." };

export const newsletter = {
  eyebrow: "Stay in touch",
  title: "News from both cities.",
  body: "New plates, openings and news. A short email, only when we have something to say.",
};

export const franchiseTeaser = {
  eyebrow: "Franchise",
  title: "Bring Kafemandu to your city.",
  body: "A full-day café and Pan-Asian table that welcomes guests of every age. Tell us where you would like to open.",
  cta: "Explore franchising",
};

export const careersTeaser = {
  eyebrow: "Careers",
  title: "Join the team.",
  body: "We are looking for people who enjoy looking after guests, from the first coffee to the last course.",
  cta: "See open roles",
};
