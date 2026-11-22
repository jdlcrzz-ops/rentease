"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { formatPeso, requireOrg } from "@/lib/org";

const KINDS = ["electricity", "water", "internet", "gas", "other"];
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const num = (v: FormDataEntryValue | null) =>
  v === null || String(v).trim() === "" ? null : Number(v);

// Split a utility bill between the tenants of a room or property.
export async function addUtilityCharge(formData: FormData) {
  const propertyId = String(formData.get("property_id") ?? "");
  const roomId = String(formData.get("room_id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const billMonth = String(formData.get("bill_month") ?? "");
  const usageStart = String(formData.get("usage_start") ?? "");
  const usageEnd = String(formData.get("usage_end") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const back = `/properties/${propertyId}/utilities`;
  function fail(msg: string): never {
    redirect(`${back}?error=${encodeURIComponent(msg)}`);
  }

  if (!propertyId) redirect("/dashboard");
  if (!KINDS.includes(kind)) fail("Please choose the type of bill");
  if (!/^\d{4}-\d{2}$/.test(billMonth)) fail("Please choose the month to add it to");
  if (usageStart && !isDate(usageStart)) fail("The usage start date is not valid");
  if (usageEnd && !isDate(usageEnd)) fail("The usage end date is not valid");

  // Either the total from the bill, or worked out from meter readings
  let total = num(formData.get("total"));
  if (total === null) {
    const prev = num(formData.get("prev_reading"));
    const curr = num(formData.get("curr_reading"));
    const rate = num(formData.get("rate"));
    if (prev === null || curr === null || rate === null)
      fail("Enter the total amount, or the previous reading, current reading and rate");
    if (curr < prev) fail("The current reading can't be lower than the previous one");
    if (rate <= 0) fail("The rate must be more than 0");
    total = Math.round((curr - prev) * rate * 100) / 100;
  }
  if (!Number.isFinite(total) || total <= 0) fail("The total must be more than 0");

  const { supabase, orgId } = await requireOrg();
  const { data, error } = await supabase.rpc("add_utility_charge", {
    org: orgId,
    p_property: propertyId,
    p_room: roomId || null,
    p_kind: kind,
    p_usage_start: usageStart || null,
    p_usage_end: usageEnd || null,
    p_total: total,
    p_bill_month: `${billMonth}-01`,
    p_note: note || null,
  });
  if (error) fail(error.message);

  const tenants = data?.tenants ?? 0;
  revalidatePath(back);
  redirect(
    `${back}?message=${encodeURIComponent(
      `Added ${formatPeso(total)}. ${tenants} tenant${tenants === 1 ? "" : "s"} share it, about ${formatPeso(data?.per_tenant ?? 0)} each.`
    )}`
  );
}

export async function removeUtilityCharge(formData: FormData) {
  const propertyId = String(formData.get("property_id") ?? "");
  const chargeId = String(formData.get("charge_id") ?? "");
  const back = `/properties/${propertyId}/utilities`;
  if (!propertyId || !chargeId) redirect("/dashboard");

  const { supabase } = await requireOrg();
  const { error } = await supabase.rpc("delete_utility_charge", { p_charge: chargeId });
  if (error) redirect(`${back}?error=${encodeURIComponent(error.message)}`);

  revalidatePath(back);
  redirect(`${back}?message=${encodeURIComponent("Removed. The tenants' bills were updated.")}`);
}
