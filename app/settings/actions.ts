"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOrg } from "@/lib/org";

export async function saveSettings(formData: FormData) {
  const mode = String(formData.get("proration_mode") ?? "");
  if (!["none", "first_and_last"].includes(mode))
    redirect("/settings?error=Please choose an option");

  const { supabase, orgId } = await requireOrg();
  const { error } = await supabase
    .from("organizations")
    .update({ proration_mode: mode })
    .eq("id", orgId);
  if (error) redirect(`/settings?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/settings");
  redirect(`/settings?message=${encodeURIComponent("Settings saved.")}`);
}
