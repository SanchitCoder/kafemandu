/**
 * Franchise page. Priority page (stated business pain point).
 * TODO (client): confirm process steps, investment ranges, qualifying criteria and all FAQ answers.
 */

export const franchisePage = {
  hero: {
    eyebrow: "Franchise",
    title: "Bring Kafemandu to your city.",
    body: "Kafemandu is a full-day destination: coffee and breakfast in the morning, Pan-Asian lunch and dinner after. We are looking for partners who share that idea.",
  },
  why: [
    { title: "A full-day model", body: "Coffee and breakfast, then Pan-Asian lunch and dinner: one outlet working across the whole day, not only the morning rush." },
    { title: "A small-plates menu", body: "Plates sized for sharing encourage guests to try more of the menu on every visit." },
    { title: "A table for every age", body: "Grandparents, executives and children can all find something at the same table, so the room is full of reasons to come back." },
  ],
  /** TODO: client to confirm each step. */
  steps: [
    { title: "Enquire", body: "Tell us about you and where you would like to open, using the form below.", todo: true },
    { title: "Discovery call", body: "We talk through the Kafemandu format and what you are looking for.", todo: true },
    { title: "Site evaluation", body: "We look at the location together and assess whether it suits the format.", todo: true },
    { title: "Agreement", body: "If we are both happy, we move to a franchise agreement.", todo: true },
  ],
  /** Investment bands are TODO. No numbers are invented — only the "let's talk" option exists until the client supplies bands. */
  investmentRanges: [{ value: "discuss", label: "Not sure yet, I would like to discuss" }],
  timelines: [
    { value: "asap", label: "As soon as possible" },
    { value: "3-6m", label: "In 3–6 months" },
    { value: "6-12m", label: "In 6–12 months" },
    { value: "exploring", label: "Just exploring" },
  ],
  /** `answer: null` ⇒ TODO; shown as "answer coming soon" and excluded from FAQPage JSON-LD. */
  faqs: [
    { q: "Where does Kafemandu operate?", a: "Kafemandu has outlets in Kathmandu and Pokhara, Nepal." },
    { q: "What is the Kafemandu format?", a: "An all-day café and Pan-Asian restaurant: coffee and breakfast in the morning, Pan-Asian small plates for lunch and dinner, for guests of all ages." },
    { q: "How do I start the conversation?", a: "Send the enquiry form on this page. A member of the team will get back to you." },
    { q: "What investment is required?", a: null },
    { q: "What do you look for in a franchise partner?", a: null },
    { q: "How long does the process take?", a: null },
    { q: "What support do franchise partners receive?", a: null },
  ] as { q: string; a: string | null }[],
};
