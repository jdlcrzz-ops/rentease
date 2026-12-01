import { createHmac, timingSafeEqual } from "node:crypto";

// ---------------------------------------------------------------------
// Create a PayMongo hosted checkout page for one payment.
// Docs: https://docs.paymongo.com/docs/payment-channels-hosted-checkout
// ---------------------------------------------------------------------
export type CheckoutInput = {
  secretKey: string;
  amountPhp: number;
  productName: string;
  successUrl: string;
  cancelUrl: string;
  reference: string;
  metadata: Record<string, string>;
  email?: string | null;
  fetchImpl?: typeof fetch;
};

export async function createCheckoutSession(i: CheckoutInput): Promise<{ id: string; url: string }> {
  const amount = Math.round(i.amountPhp * 100); // PayMongo wants centavos
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount");

  const attributes: Record<string, unknown> = {
    line_items: [{ name: i.productName, amount, currency: "PHP", quantity: 1 }],
    payment_method_types: ["card", "gcash", "qrph"],
    success_url: i.successUrl,
    cancel_url: i.cancelUrl,
    reference_number: i.reference,
    send_email_receipt: true,
    metadata: i.metadata,
  };
  if (i.email) attributes.billing = { email: i.email };

  const res = await (i.fetchImpl ?? fetch)("https://api.paymongo.com/v2/checkout_sessions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${Buffer.from(`${i.secretKey}:`).toString("base64")}`,
    },
    body: JSON.stringify({ data: { attributes } }),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = json?.errors?.[0]?.detail ?? `PayMongo error (${res.status})`;
    throw new Error(String(detail));
  }

  const url = json?.data?.attributes?.checkout_url;
  const id = json?.data?.id;
  if (!url || !id) throw new Error("PayMongo did not return a checkout link");
  return { id: String(id), url: String(url) };
}

// ---------------------------------------------------------------------
// Check that a webhook really came from PayMongo.
// Header looks like: t=1496734173,te=<test signature>,li=<live signature>
// Signature = HMAC-SHA256( secret, `${t}.${rawBody}` ), hex.
// ---------------------------------------------------------------------
export function verifyPaymongoSignature(rawBody: string, header: string, secret: string): boolean {
  if (!rawBody || !header || !secret) return false;

  const parts: Record<string, string> = {};
  for (const piece of header.split(",")) {
    const i = piece.indexOf("=");
    if (i > 0) parts[piece.slice(0, i).trim()] = piece.slice(i + 1).trim();
  }
  const t = parts.t;
  if (!t) return false;

  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
  const expectedBuf = Buffer.from(expected);

  // Test events carry the signature in "te", live events in "li"
  return [parts.te, parts.li].some((candidate) => {
    if (!candidate || candidate.length !== expected.length) return false;
    return timingSafeEqual(expectedBuf, Buffer.from(candidate));
  });
}

// ---------------------------------------------------------------------
// Pull out what we need from a "checkout_session.payment.paid" event.
// Handles both payload shapes PayMongo documents.
// ---------------------------------------------------------------------
export type PaidCheckout = { sessionId: string; orgId: string; amountPhp: number };

type Loose = Record<string, unknown>;
const obj = (v: unknown): Loose => (v && typeof v === "object" ? (v as Loose) : {});

export function extractPaidCheckout(body: unknown): PaidCheckout | null {
  const d = obj(obj(body).data);

  // New shape: data.type = event name, data.data = the checkout session
  // Classic shape: data.type = "event", data.attributes.type = name, data.attributes.data = session
  const classic = d.type === "event";
  const eventType = classic ? obj(d.attributes).type : d.type;
  if (eventType !== "checkout_session.payment.paid") return null;

  const session = obj(classic ? obj(d.attributes).data : d.data);
  const attrs = obj(session.attributes);
  const metadata = obj(attrs.metadata);
  const orgId = typeof metadata.organization_id === "string" ? metadata.organization_id : "";
  const sessionId = typeof session.id === "string" ? session.id : "";

  const payments = Array.isArray(attrs.payments) ? attrs.payments : [];
  const paid = payments.map(obj).find((p) => obj(p.attributes).status === "paid");
  const centavos = Number(obj(paid?.attributes).amount);

  if (!orgId || !sessionId || !Number.isFinite(centavos) || centavos <= 0) return null;
  return { sessionId, orgId, amountPhp: centavos / 100 };
}
