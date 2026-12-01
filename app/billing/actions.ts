"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createCheckoutSession } from "@/lib/paymongo";
import { requireOrg } from "@/lib/org";

// Sends the owner to a PayMongo page to pay their subscription.
export async function startCheckout() {
  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  if (!secretKey) redirect("/billing?error=Online payment is not set up yet.");

  const { orgId, orgName, access, user } = await requireOrg({ allowLocked: true });
  if (!access) redirect("/billing?error=Billing is not set up yet.");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  let url = "";
  let failure = "";
  try {
    const session = await createCheckoutSession({
      secretKey,
      amountPhp: Number(access.amount_due),
      productName: `RentEase subscription (${orgName})`,
      successUrl: `${origin}/billing?paid=1`,
      cancelUrl: `${origin}/billing`,
      reference: `RE-${orgId.slice(0, 8)}-${Date.now()}`,
      metadata: { organization_id: orgId, product: "subscription" },
      email: user.email,
    });
    url = session.url;
  } catch (e) {
    failure = e instanceof Error ? e.message : "Could not start the payment.";
  }

  // redirect() must be called outside try/catch
  if (failure) redirect(`/billing?error=${encodeURIComponent(failure)}`);
  redirect(url);
}
