import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { formatDate, formatMonth, formatPeso, requireOrg, todayInManila } from "@/lib/org";
import { addUtilityCharge, removeUtilityCharge } from "./actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; message?: string }>;
};

export default function UtilitiesPage(props: Props) {
  return (
    <Suspense fallback={<p className="md-page md-muted">Loading...</p>}>
      <Utilities {...props} />
    </Suspense>
  );
}

const KIND_LABEL: Record<string, string> = {
  electricity: "Electricity",
  water: "Water",
  internet: "Internet",
  gas: "Gas",
  other: "Other",
};

async function Utilities({ params, searchParams }: Props) {
  await connection();
  const { id } = await params;
  const { error, message } = await searchParams;
  const { supabase } = await requireOrg();
  const today = todayInManila();

  const { data: property } = await supabase
    .from("properties")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();
  if (!property) notFound();

  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, name")
    .eq("property_id", id)
    .order("created_at");
  const roomName = new Map((rooms ?? []).map((r) => [r.id, r.name]));

  const { data: charges } = await supabase
    .from("utility_charges")
    .select("*")
    .eq("property_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <main className="md-page">
      <Link href={`/properties/${property.id}`} className="md-btn md-btn-tonal md-btn-sm">
        &larr; {property.name}
      </Link>

      <header className="mb-6 mt-5">
        <h1 className="md-display">Utilities</h1>
        <p className="md-muted mt-2">
          Split an electricity, water or internet bill between your tenants. Each
          tenant&apos;s share is added to their bill.
        </p>
      </header>

      {error && <p className="md-banner-error mb-4">{error}</p>}
      {message && <p className="md-banner-ok mb-4">{message}</p>}

      <form action={addUtilityCharge} className="md-card md-stack">
        <h2 className="md-title">Add a utility bill</h2>
        <input type="hidden" name="property_id" value={property.id} />

        <label className="md-labeled">
          <span>Split between</span>
          <select name="room_id" defaultValue="">
            <option value="">Whole property (all tenants)</option>
            {(rooms ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} only
              </option>
            ))}
          </select>
        </label>

        <label className="md-labeled">
          <span>Type of bill</span>
          <select name="kind" defaultValue="electricity" required>
            <option value="electricity">Electricity</option>
            <option value="water">Water</option>
            <option value="internet">Internet</option>
            <option value="gas">Gas</option>
            <option value="other">Other</option>
          </select>
        </label>

        <label className="md-labeled">
          <span>Add it to the tenant bills of this month</span>
          <input name="bill_month" type="month" defaultValue={today.slice(0, 7)} required />
        </label>
        <p className="md-muted -mt-2 text-sm">
          Utility bills usually arrive after the month ends. For example, add
          October&apos;s electricity to the bills for November.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <label className="md-labeled">
            <span>Used from (optional)</span>
            <input name="usage_start" type="date" />
          </label>
          <label className="md-labeled">
            <span>Used until (optional)</span>
            <input name="usage_end" type="date" />
          </label>
        </div>

        <label className="md-field">
          <input
            name="total"
            type="number"
            min={0.01}
            max={1000000}
            step="0.01"
            placeholder=" "
          />
          <span>Total amount from the bill (PHP)</span>
        </label>

        <details>
          <summary className="md-btn md-btn-outlined md-btn-sm">
            Or work it out from a meter
          </summary>
          <div className="md-stack mt-3">
            <p className="md-muted text-sm">
              Leave the total empty and fill these in. Total = (current -
              previous) × rate.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="md-field">
                <input name="prev_reading" type="number" min={0} step="0.01" placeholder=" " />
                <span>Previous reading</span>
              </label>
              <label className="md-field">
                <input name="curr_reading" type="number" min={0} step="0.01" placeholder=" " />
                <span>Current reading</span>
              </label>
            </div>
            <label className="md-field">
              <input name="rate" type="number" min={0} step="0.0001" placeholder=" " />
              <span>Rate per unit (PHP per kWh or per m³)</span>
            </label>
          </div>
        </details>

        <label className="md-field">
          <input name="note" placeholder=" " maxLength={120} />
          <span>Note (optional, e.g. Meralco October)</span>
        </label>

        <p className="md-muted text-sm">
          The amount is split equally between the tenants who have a bill that
          month in the room or property you choose. Any leftover centavos go to
          the first tenants, so the shares always add up exactly.
        </p>

        <button className="md-btn md-btn-filled md-btn-block">Split and add to bills</button>
      </form>

      <section className="md-stack mt-8">
        <h2 className="md-headline">Recent utility bills</h2>
        {(charges ?? []).length === 0 && (
          <p className="md-muted">Nothing added yet.</p>
        )}
        {(charges ?? []).map((c) => (
          <div key={c.id} className="md-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="md-title">
                  {KIND_LABEL[c.kind] ?? c.kind}
                  {c.note ? <span className="md-muted font-normal"> · {c.note}</span> : null}
                </div>
                <div className="md-muted text-sm">
                  {c.room_id ? roomName.get(c.room_id) ?? "Room" : "Whole property"} ·{" "}
                  added to the {formatMonth(c.bill_month)} bills
                </div>
                {(c.usage_start || c.usage_end) && (
                  <div className="md-muted text-sm">
                    Used {formatDate(c.usage_start)} to {formatDate(c.usage_end)}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="md-stat-value">{formatPeso(c.total_amount)}</div>
                <div className="md-muted text-sm">
                  {c.tenants_count} tenant{c.tenants_count === 1 ? "" : "s"} · about{" "}
                  {formatPeso(Number(c.total_amount) / Number(c.tenants_count))} each
                </div>
              </div>
            </div>

            <details className="mt-4">
              <summary className="md-btn md-btn-outlined md-btn-sm">Remove</summary>
              <form action={removeUtilityCharge} className="mt-3 flex flex-col gap-3">
                <p className="md-muted text-sm">
                  This takes the shares off the tenants&apos; bills again. Use it to
                  fix a mistake.
                </p>
                <input type="hidden" name="property_id" value={property.id} />
                <input type="hidden" name="charge_id" value={c.id} />
                <button className="md-btn md-btn-danger md-btn-sm">Yes, remove it</button>
              </form>
            </details>
          </div>
        ))}
      </section>
    </main>
  );
}
