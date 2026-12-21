/**
 * Legal pages — TEMPLATE TEXT ONLY. TODO (client): have all three reviewed by a qualified lawyer
 * and fill in the legal entity name, registered address and contact email.
 */
export interface LegalSection { heading: string; body: string[] }
export interface LegalDoc { title: string; slug: string; description: string; updated: string; sections: LegalSection[] }

export const legalReviewNotice =
  "Template text: this page has not yet been reviewed by a lawyer. It must be reviewed and completed before launch.";

export const legalEntity = {
  name: "KAFEMANDU", // TODO: registered legal entity name
  address: "Kathmandu and Pokhara, Nepal", // TODO: registered address
  email: null as string | null, // TODO: privacy contact email
};

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  slug: "privacy",
  description: "How Kafemandu collects, uses and protects personal information on this website.",
  updated: "TODO: date of legal review",
  sections: [
    { heading: "Who we are", body: ["This website is operated by KAFEMANDU (“we”, “us”), a café and restaurant business with outlets in Kathmandu and Pokhara, Nepal."] },
    { heading: "What we collect", body: [
      "Information you give us through our forms: reservations (name, phone, email, outlet, date, time, party size, notes), franchise enquiries, job applications (including your CV), newsletter sign-ups, waitlist sign-ups and general enquiries.",
      "If analytics cookies are accepted: anonymous usage information such as pages visited and device type, collected through Google Analytics and Hotjar.",
    ] },
    { heading: "How we use it", body: [
      "To handle your reservation or enquiry, to consider your job application, to send the email updates you asked for, and to improve the website.",
      "We do not sell your personal information.",
    ] },
    { heading: "Who we share it with", body: [
      "Service providers that help us run the website and handle enquiries (for example, our hosting provider, customer-relationship and email tools, and, if you choose to pay online, the payment provider). They may only use the information to provide their service to us.",
    ] },
    { heading: "Your choices", body: [
      "You can ask to see, correct or delete the information we hold about you, and you can unsubscribe from emails at any time. You can change your cookie choice at any time from “Cookie settings” in the footer.",
    ] },
    { heading: "Retention and security", body: [
      "We keep information only as long as needed for the purpose it was collected for. We take reasonable steps to protect it, but no online system is completely secure.",
    ] },
    { heading: "Contact", body: ["To exercise your rights or ask a question, contact us using the details on our Contact page."] },
  ],
};

export const terms: LegalDoc = {
  title: "Terms of Use",
  slug: "terms",
  description: "The terms for using the Kafemandu website and making reservations or pre-orders.",
  updated: "TODO: date of legal review",
  sections: [
    { heading: "Using this website", body: ["By using this website you agree to these terms. Please use it lawfully and do not attempt to disrupt it."] },
    { heading: "Reservations", body: [
      "A reservation request sent through this website is not confirmed until we confirm it with you (for example by phone, email or WhatsApp). We may hold a table for a limited time. TODO: confirm hold time, cancellation and group-booking policy.",
    ] },
    { heading: "Pre-orders and payments", body: [
      "Where pre-orders are offered, prices are shown in Nepalese rupees (NPR). Payments are handled by the payment provider you choose and are confirmed only after the provider verifies them. TODO: confirm refunds, delivery and collection terms.",
    ] },
    { heading: "Menu and prices", body: ["Menus, prices and opening hours may change. We take care to keep this website accurate but cannot guarantee it is always up to date."] },
    { heading: "Franchise and careers enquiries", body: ["Submitting a franchise enquiry or a job application does not create any agreement or offer of employment."] },
    { heading: "Intellectual property", body: ["The name, wordmark, text and photographs on this website belong to Kafemandu or its licensors. Please do not reuse them without permission."] },
    { heading: "Liability and governing law", body: ["To the extent the law allows, we are not liable for loss arising from use of this website. TODO: confirm governing law and jurisdiction (Nepal)."] },
  ],
};

export const cookies: LegalDoc = {
  title: "Cookie Policy",
  slug: "cookies",
  description: "Which cookies and similar technologies the Kafemandu website uses and how to control them.",
  updated: "TODO: date of legal review",
  sections: [
    { heading: "What cookies are", body: ["Cookies are small files stored on your device. We also use similar browser storage."] },
    { heading: "Essential", body: ["We store your cookie choice and the outlet (Kathmandu or Pokhara) you last selected, so the site can remember them. These do not track you across other sites."] },
    { heading: "Analytics (optional)", body: [
      "If you accept analytics, we load Google Analytics (GA4) and Hotjar to understand how the website is used. They are not loaded unless you accept.",
    ] },
    { heading: "Live chat (optional)", body: ["If you open live chat, a chat provider (Crisp) is loaded and may set its own cookies to keep your conversation."] },
    { heading: "Embedded content", body: ["Maps and videos are only loaded when you click them. The map or video provider may then set cookies."] },
    { heading: "Changing your choice", body: ["Use “Cookie settings” in the footer at any time to change or withdraw your choice."] },
  ],
};

export const legalDocs = { privacy, terms, cookies };
