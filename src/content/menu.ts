/**
 * Menu data. Order = the day: Coffee & Drinks → Breakfast → Lunch → Dinner.
 *
 * ALL ITEMS BELOW ARE SAMPLES (`sample: true`) so the layout can be reviewed. Names, descriptions and
 * prices are NOT real. Their photos are stock stand-ins (`placeholder: true` on the image).
 * TODO (client): supply the real menu — names, descriptions, prices in NPR, dietary tags — and the PDF menu.
 * Delete `sample: true` from each item once it is real. Production builds fail while any remain.
 */
import type { ImageKey } from "./images";

export type MenuCategoryId = "drinks" | "breakfast" | "lunch" | "dinner";

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  /** Which part of the day this belongs to (drives tab styling). */
  dayPart: "morning" | "afternoon" | "evening";
  intro: string;
}

export const menuCategories: MenuCategory[] = [
  { id: "drinks", label: "Coffee & Drinks", dayPart: "morning", intro: "Coffee and related drinks, from the first cup of the day." },
  { id: "breakfast", label: "Breakfast", dayPart: "morning", intro: "Small plates for the morning table. Order a few and share." },
  { id: "lunch", label: "Lunch", dayPart: "afternoon", intro: "Pan-Asian small plates, brought out as they are ready." },
  { id: "dinner", label: "Dinner", dayPart: "evening", intro: "Pan-Asian plates for the middle of the table." },
];

export interface MenuItem {
  id: string;
  category: MenuCategoryId;
  name: string;
  description: string;
  /** Price in NPR; null ⇒ "Price to be confirmed". */
  price: number | null;
  vegetarian: boolean;
  /** 0 = not spicy … 3 = hot. */
  spice: 0 | 1 | 2 | 3;
  image: ImageKey;
  /** Show on the Home "small plates" grid. */
  featured?: boolean;
  /** Stand-in content — see header. */
  sample: true;
}

export const menuItems: MenuItem[] = [
  // ── Coffee & Drinks
  { id: "espresso", category: "drinks", name: "Espresso", description: "A short, concentrated shot. The place to start.", price: 220, vegetarian: true, spice: 0, image: "drink-espresso", sample: true },
  { id: "flat-white", category: "drinks", name: "Flat white", description: "Espresso with silky steamed milk.", price: 340, vegetarian: true, spice: 0, image: "drink-latte", featured: true, sample: true },
  { id: "double-espresso", category: "drinks", name: "Double espresso", description: "Two shots, pulled to order.", price: 290, vegetarian: true, spice: 0, image: "drink-pour", sample: true },
  { id: "filter-coffee", category: "drinks", name: "Filter coffee", description: "A gentle, clean cup, served hot.", price: 300, vegetarian: true, spice: 0, image: "hero-morning", sample: true },
  { id: "masala-tea", category: "drinks", name: "Masala tea", description: "Milk tea with warming spices.", price: 240, vegetarian: true, spice: 1, image: "drink-chai", sample: true },
  // ── Breakfast
  { id: "eggs-toast", category: "breakfast", name: "Eggs, toast & potatoes", description: "Two eggs your way, toasted bread and crisp potatoes.", price: 520, vegetarian: true, spice: 0, image: "breakfast-eggs", featured: true, sample: true },
  { id: "croissant", category: "breakfast", name: "Butter croissant", description: "Flaky and warm, with butter and preserve.", price: 280, vegetarian: true, spice: 0, image: "breakfast-croissant", sample: true },
  { id: "croissant-coffee", category: "breakfast", name: "Croissant & filter coffee", description: "A quiet morning pairing.", price: 520, vegetarian: true, spice: 0, image: "breakfast-croissant-cup", sample: true },
  // ── Lunch
  { id: "noodle-soup", category: "lunch", name: "Noodle soup", description: "Hand-pulled style noodles in a light, savoury broth.", price: 480, vegetarian: false, spice: 1, image: "lunch-noodles", featured: true, sample: true },
  { id: "stir-fried-noodles", category: "lunch", name: "Stir-fried noodles", description: "Wok-tossed with spring onion and seasonal vegetables.", price: 450, vegetarian: true, spice: 2, image: "lunch-noodle-bowl", featured: true, sample: true },
  { id: "steamed-dumplings", category: "lunch", name: "Steamed dumplings", description: "Six to a steamer, with a dipping sauce.", price: 420, vegetarian: false, spice: 1, image: "hero-afternoon", featured: true, sample: true },
  { id: "sushi-selection", category: "lunch", name: "Sushi & roll selection", description: "A shared selection for the middle of the table.", price: 780, vegetarian: false, spice: 0, image: "story-afternoon", sample: true },
  { id: "noodles-rice-soup", category: "lunch", name: "Noodles, rice & soup set", description: "A small-plate lunch set: a little of each.", price: 560, vegetarian: false, spice: 1, image: "lunch-table", sample: true },
  // ── Dinner
  { id: "pan-fried-gyoza", category: "dinner", name: "Pan-fried gyoza", description: "Crisp-bottomed dumplings with a sharp dipping sauce.", price: 460, vegetarian: false, spice: 1, image: "story-evening", featured: true, sample: true },
  { id: "wok-vegetables", category: "dinner", name: "Wok vegetables", description: "Seasonal vegetables, fast and hot from the wok.", price: 400, vegetarian: true, spice: 2, image: "dinner-wok", featured: true, sample: true },
  { id: "rice-plate", category: "dinner", name: "Rice with sliced meat & greens", description: "Steamed rice, sliced meat, greens and dipping sauces.", price: 620, vegetarian: false, spice: 2, image: "dinner-table", featured: true, sample: true },
  { id: "dinner-dumplings", category: "dinner", name: "Steamed dumplings (dinner)", description: "The lunch favourite, served for the evening table.", price: 420, vegetarian: false, spice: 1, image: "hero-afternoon", sample: true },
  { id: "dinner-noodles", category: "dinner", name: "Stir-fried noodles (dinner)", description: "A shareable portion for the table.", price: 450, vegetarian: true, spice: 2, image: "lunch-noodle-bowl", sample: true },
];

export const featuredPlates = menuItems.filter((i) => i.featured);

/** "रू 420" — NPR formatting with thousands separators. */
export function formatNpr(value: number): string {
  return `रू\u00A0${new Intl.NumberFormat("en-IN").format(value)}`;
}

export const spiceLabels = ["Mild", "Gentle heat", "Medium heat", "Hot"] as const;
