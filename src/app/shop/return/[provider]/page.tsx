import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Metadata } from "next";
import { PurchaseTracker } from "@/components/forms/PurchaseTracker";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { formatNpr } from "@/content/menu";
import { launchProduct } from "@/content/product";
import { deliverNotice } from "@/lib/leads/deliver";
import { providers, type ProviderId } from "@/lib/payments";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false } };

/**
 * Landing page after Khalti / eSewa. The payment is verified SERVER-SIDE against the provider's API
 * (we never trust the redirect parameters on their own).
 */
export default async function PaymentReturn({ params, searchParams }: { params: Promise<{ provider: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { provider: id } = await params;
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] ?? "" : v ?? ""]));
  const provider = providers[id as ProviderId];

  let status: "paid" | "pending" | "failed" = "failed";
  let reference: string | undefined, amount: number | undefined, orderId: string | undefined, detail: string | undefined;
  if (provider?.enabled()) {
    try {
      const r = await provider.verify(flat);
      ({ status, reference, amountNpr: amount, orderId, detail } = { ...r, amountNpr: r.amountNpr });
      if (status === "paid") void deliverNotice("preorder-paid", { orderId: orderId ?? "", provider: provider.id, product: launchProduct.name, amountNpr: String(amount ?? ""), reference: reference ?? "" });
    } catch (e) {
      console.error("[payments] verify failed:", e instanceof Error ? e.message : e);
      detail = "We could not verify the payment just now.";
    }
  } else detail = "That payment method isn't available.";

  const view = {
    paid: { Icon: CheckCircle2, title: "Thank you. Payment received.", body: "Your pre-order is confirmed. We will message you about collection or delivery." },
    pending: { Icon: Clock, title: "Your payment is pending.", body: "The provider has not confirmed it yet. Please check again in a few minutes, or contact us." },
    failed: { Icon: XCircle, title: "The payment did not go through.", body: "You have not been charged for this order. You can try again from the shop." },
  }[status];

  return (
    <Section tone="cream" className="!py-24">
      <Container className="max-w-2xl">
        <div role="status" className="rounded-3xl border-2 border-maroon bg-white p-8 sm:p-10">
          <view.Icon size={44} className="text-maroon" aria-hidden="true" strokeWidth={1.5} />
          <h1 className="mt-4 font-display text-4xl text-maroon">{view.title}</h1>
          <p className="mt-3 text-xl">{view.body}</p>
          {status === "paid" && (
            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded-2xl bg-cream p-5 text-lg">
              {orderId && (<><dt className="font-semibold">Order</dt><dd className="tabular">{orderId}</dd></>)}
              {amount != null && (<><dt className="font-semibold">Paid</dt><dd className="price">{formatNpr(amount)}</dd></>)}
              {reference && (<><dt className="font-semibold">Reference</dt><dd className="tabular">{reference}</dd></>)}
            </dl>
          )}
          {status !== "paid" && detail && <p className="mt-3 text-base text-umber">{detail}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop">Back to the shop</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">Contact us</ButtonLink>
          </div>
        </div>
        {status === "paid" && <PurchaseTracker value={amount} orderId={orderId} />}
      </Container>
    </Section>
  );
}
