/**
 * WhatsApp Business (Cloud) API — RESERVED HOOK. Intentionally NOT built yet (per brief).
 *
 * To send an automatic reservation confirmation later:
 *   1. Create a Meta app + WhatsApp Business account, verify the business, and get a phone-number id.
 *   2. Set WHATSAPP_CLOUD_TOKEN and WHATSAPP_CLOUD_PHONE_ID.
 *   3. Create + get approved a message template, e.g. "reservation_confirmation".
 *   4. Implement the call below (POST https://graph.facebook.com/v21.0/{phone-id}/messages) and it is
 *      invoked automatically from src/lib/leads/deliver.ts after a reservation is delivered.
 */
import type { LeadEnvelope } from "./summary";

export const whatsappCloudConfigured = () =>
  !!process.env.WHATSAPP_CLOUD_TOKEN?.trim() && !!process.env.WHATSAPP_CLOUD_PHONE_ID?.trim();

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- stub: signature is the documented hook
export async function sendReservationConfirmation(_envelope: LeadEnvelope): Promise<void> {
  // TODO: implement when the client has a verified WhatsApp Business account and an approved template.
  return;
}
