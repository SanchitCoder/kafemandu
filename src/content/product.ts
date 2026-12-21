/**
 * Shop / Launch page product. TODO (client): the launch product is undecided (e.g. packaged coffee, gift card).
 * The entry below is a SAMPLE so the template can be reviewed — it is not a real product.
 * Pricing is always re-read from this file on the server; the browser never sends a price.
 */
import type { ImageKey } from "./images";

export interface LaunchProduct {
  id: string;
  name: string;
  tagline: string;
  description: string;
  details: string[];
  /** NPR. null ⇒ waitlist only. */
  price: number | null;
  image: ImageKey;
  /** Pre-order is only offered if a payment provider is configured AND `price` is set. */
  preorderEnabled: boolean;
  sample: true;
}

export const launchProduct: LaunchProduct = {
  id: "house-coffee-250",
  name: "Kafemandu house coffee, 250 g",
  tagline: "The cup we start the day with, to take home.",
  description: "A packaged coffee to brew at home. (Sample product — the real launch product is still to be confirmed.)",
  details: ["250 g, whole bean or ground", "Sample product details", "Collected from an outlet or delivered (TODO: confirm fulfilment)"],
  price: 1200,
  image: "shop-beans",
  preorderEnabled: true,
  sample: true,
};
