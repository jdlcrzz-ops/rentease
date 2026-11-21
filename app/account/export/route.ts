import { NextResponse, type NextRequest } from "next/server";
import { toCsv } from "@/lib/csv";
import { fetchAll } from "@/lib/fetch-all";
import { createClient } from "@/lib/supabase/server";

type Row = Record<string, unknown>;

// Downloads a business's own records. The database only returns rows the
// signed-in person is allowed to see, so nobody can download someone else's.
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") ?? "all";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Please sign in first.", { status: 401 });

  const { data: org } = await supabase
    .from("organizations")
    .select("id, name, payment_instructions")
    .limit(1)
    .maybeSingle();
  if (!org) return new NextResponse("No business found.", { status: 404 });

  const stamp = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const csvResponse = (name: string, body: string) =>
    new NextResponse(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="rentease-${name}-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });

  try {
    if (type === "tenants") {
      const tenants = await fetchAll((a, b) =>
        supabase.from("tenants").select("*").order("full_name").order("id").range(a, b)
      );
      const occs = await fetchAll((a, b) =>
        supabase.from("occupancies").select("*").order("move_in_date").order("id").range(a, b)
      );
      const beds = await fetchAll((a, b) => supabase.from("beds").select("id, label, room_id").order("id").range(a, b));
      const rooms = await fetchAll((a, b) => supabase.from("rooms").select("id, name, property_id").order("id").range(a, b));
      const props = await fetchAll((a, b) => supabase.from("properties").select("id, name").order("id").range(a, b));

      const byId = (rows: Row[]) => new Map(rows.map((r) => [String(r.id), r]));
      const bedMap = byId(beds);
      const roomMap = byId(rooms);
      const propMap = byId(props);

      const current = (tenantId: unknown) =>
        occs.filter((o) => o.tenant_id === tenantId && o.move_out_date === null).at(-1);
      const place = (o: Row | undefined) => {
        if (!o) return "";
        const bed = bedMap.get(String(o.bed_id));
        const room = bed ? roomMap.get(String(bed.room_id)) : undefined;
        const prop = room ? propMap.get(String(room.property_id)) : undefined;
        return [prop?.name, room?.name, bed?.label].filter(Boolean).join(" / ");
      };

      return csvResponse(
        "tenants",
        toCsv(
          [
            { header: "Name", get: (r) => r.full_name },
            { header: "Mobile", get: (r) => r.phone },
            { header: "Email", get: (r) => r.email },
            { header: "Emergency contact", get: (r) => r.emergency_contact_name },
            { header: "Emergency number", get: (r) => r.emergency_contact_phone },
            { header: "Status", get: (r) => (r.archived ? "Archived" : "Active") },
            { header: "Current place", get: (r) => place(current(r.id)) },
            { header: "Move-in date", get: (r) => current(r.id)?.move_in_date },
            { header: "Monthly rent", get: (r) => current(r.id)?.monthly_rate },
            { header: "Deposit", get: (r) => current(r.id)?.deposit_amount },
            { header: "Due day", get: (r) => current(r.id)?.due_day },
          ],
          tenants
        )
      );
    }

    if (type === "bills") {
      const bills = await fetchAll((a, b) =>
        supabase.from("bill_details").select("*").order("due_date").order("id").range(a, b)
      );
      return csvResponse(
        "bills",
        toCsv(
          [
            { header: "Tenant", get: (r) => r.tenant_name },
            { header: "Property", get: (r) => r.property_name },
            { header: "Room", get: (r) => r.room_name },
            { header: "Bed", get: (r) => r.bed_label },
            { header: "Month", get: (r) => String(r.period_start ?? "").slice(0, 7) },
            { header: "Due date", get: (r) => r.due_date },
            { header: "Rent", get: (r) => r.rent_amount },
            { header: "Utilities", get: (r) => r.utilities_amount },
            { header: "Other", get: (r) => r.other_amount },
            { header: "Late fee", get: (r) => r.late_fee_amount },
            { header: "Total", get: (r) => r.total_amount },
            { header: "Paid", get: (r) => r.paid_amount },
            {
              header: "Balance",
              get: (r) => Math.round((Number(r.total_amount) - Number(r.paid_amount)) * 100) / 100,
            },
            { header: "Status", get: (r) => r.status },
          ],
          bills
        )
      );
    }

    if (type === "payments") {
      const payments = await fetchAll((a, b) =>
        supabase.from("payments").select("*").order("paid_at").order("id").range(a, b)
      );
      const bills = await fetchAll((a, b) =>
        supabase.from("bill_details").select("id, tenant_name, period_start").order("id").range(a, b)
      );
      const billMap = new Map(bills.map((b) => [String(b.id), b]));
      return csvResponse(
        "payments",
        toCsv(
          [
            { header: "Date received", get: (r) => r.paid_at },
            { header: "Tenant", get: (r) => billMap.get(String(r.bill_id))?.tenant_name },
            {
              header: "For month",
              get: (r) => String(billMap.get(String(r.bill_id))?.period_start ?? "").slice(0, 7),
            },
            { header: "Amount", get: (r) => r.amount },
            { header: "Method", get: (r) => r.method },
            { header: "Reference", get: (r) => r.reference_no },
            { header: "Status", get: (r) => r.status },
          ],
          payments
        )
      );
    }

    // Everything, in one file (JSON opens in any text editor and can be
    // moved to another system). Private link codes are left out on purpose.
    const [properties, rooms, beds, tenants, occupancies, bills, payments, reminders] =
      await Promise.all([
        fetchAll((a, b) => supabase.from("properties").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("rooms").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("beds").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("tenants").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("occupancies").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("bills").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("payments").select("*").order("id").range(a, b)),
        fetchAll((a, b) => supabase.from("reminder_log").select("*").order("id").range(a, b)),
      ]);

    const safeTenants = tenants.map((t) => {
      const copy = { ...t };
      delete copy.portal_token;
      return copy;
    });

    const body = JSON.stringify(
      {
        exported_on: stamp,
        business: { name: org.name, payment_instructions: org.payment_instructions },
        properties,
        rooms,
        beds,
        tenants: safeTenants,
        occupancies,
        bills,
        payments,
        reminders_sent: reminders,
      },
      null,
      2
    );
    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="rentease-all-data-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return new NextResponse(
      `Sorry, the download failed: ${e instanceof Error ? e.message : "unknown error"}`,
      { status: 500 }
    );
  }
}
