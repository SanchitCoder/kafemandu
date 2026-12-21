import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { launchProduct } from "@/content/product";
import { site } from "@/content/site";
import { liveProviders, providers } from "@/lib/payments";
import { newOrderId } from "@/lib/payments/order";
import { deliverNotice } from "@/lib/leads/deliver";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { fieldErrors } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const body = z.object({
  provider: z.enum(["khalti", "esewa"]),
  productId: z.string(),
  quantity: z.coerce.number().int().min(1).max(10),
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.email("Please enter a valid email address."),
  phone: z.string().trim().regex(/^[+()\d][\d\s().-]{6,19}$/, "Please enter a valid phone number."),
  website: z.string().optional(),
});

const json = (b: Record<string, unknown>, status = 200) => NextResponse.json(b, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return json({ ok: false, code: "forbidden" }, 403);
  const rl = await rateLimit(`pay:${clientIp(req.headers)}`, 6, 600);
  if (!rl.ok) return json({ ok: false, code: "rate_limited", message: "Too many attempts. Please try again shortly." }, 429);

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, code: "invalid", errors: fieldErrors(parsed.error.issues) }, 422);
  const b = parsed.data;
  if (b.website) return json({ ok: false, code: "invalid" }, 422);

  // Server decides everything that matters: product, price, whether payments are on.
  const available = liveProviders();
  if (available.length === 0 || !launchProduct.preorderEnabled || launchProduct.price == null || b.productId !== launchProduct.id)
    return json({ ok: false, code: "waitlist_only", message: "Pre-orders aren't open yet. Please join the waitlist." }, 409);
  const provider = providers[b.provider];
  if (!provider.enabled()) return json({ ok: false, code: "provider_unavailable", message: "That payment method isn't available." }, 409);

  const orderId = newOrderId(b.quantity);
  const amountNpr = launchProduct.price * b.quantity;
  try {
    const result = await provider.initiate({
      orderId, amountNpr, productName: launchProduct.name, customer: { name: b.name, email: b.email, phone: b.phone }, siteUrl: site.url,
    });
    // Record who started the order (the return page only knows the order id).
    void deliverNotice("preorder-started", { orderId, provider: provider.id, product: launchProduct.name, quantity: String(b.quantity), amountNpr: String(amountNpr), name: b.name, email: b.email, phone: b.phone });
    return json({ ok: true, orderId, ...result });
  } catch (err) {
    console.error("[payments] initiate failed:", err instanceof Error ? err.message : err);
    return json({ ok: false, code: "provider_error", message: "We couldn't start the payment. Please try again." }, 502);
  }
}
