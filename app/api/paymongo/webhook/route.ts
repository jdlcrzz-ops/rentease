import { NextResponse, type NextRequest } from "next/server";
import { extractPaidCheckout, verifyPaymongoSignature } from "@/lib/paymongo";
import { createClient } from "@/lib/supabase/server";

// PayMongo calls this address when a customer has paid.
// 1) check the signature  2) extend the subscription  3) answer 200.
export async function POST(request: NextRequest) {
  const secret = process.env.PAYMONGO_WEBHOOK_SECRET;
  const dbKey = process.env.PAYMONGO_DB_KEY;
  if (!secret || !dbKey) return new NextResponse("Not configured", { status: 503 });

  // Use the raw text: any change to the body would break the signature
  const raw = await request.text();
  const header = request.headers.get("paymongo-signature") ?? "";
  if (!verifyPaymongoSignature(raw, header, secret)) {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }

  const paid = extractPaidCheckout(body);
  if (!paid) return NextResponse.json({ ok: true, ignored: true }); // other event types

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("apply_paymongo_payment", {
    p_key: dbKey,
    p_org: paid.orgId,
    p_reference: paid.sessionId,
    p_amount: paid.amountPhp,
  });

  // A non-200 answer makes PayMongo try again later
  if (error) return new NextResponse("Could not record payment", { status: 500 });
  return NextResponse.json({ ok: true, result: data });
}
