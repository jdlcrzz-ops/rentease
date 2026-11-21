"use server";

import { redirect } from "next/navigation";
import { fetchAll } from "@/lib/fetch-all";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "payment-proofs";

// Permanently deletes the signed-in person's account and all business data.
export async function deleteAccount(formData: FormData) {
  const confirmText = String(formData.get("confirm") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fail = (msg: string): never =>
    redirect(`/account?error=${encodeURIComponent(msg)}`);

  if (confirmText !== "DELETE") fail("Please type DELETE in capital letters to confirm.");
  if (!password) fail("Please enter your password.");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) redirect("/login");

  // Ask for the password again, so a borrowed phone can't delete an account
  const { error: passwordError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });
  if (passwordError) fail("That password isn't correct.");

  // 1) Delete the payment screenshots (files) first
  try {
    const paths = new Set<string>();

    const payments = await fetchAll((a, b) =>
      supabase.from("payments").select("id, proof_path").order("id").range(a, b)
    );
    for (const p of payments) if (typeof p.proof_path === "string") paths.add(p.proof_path);

    // Also catch files that were uploaded but never attached to a payment
    const tenants = await fetchAll((a, b) =>
      supabase.from("tenants").select("id, portal_token").order("id").range(a, b)
    );
    for (const t of tenants) {
      const token = String(t.portal_token ?? "");
      if (!token) continue;
      const { data: files } = await supabase.storage.from(BUCKET).list(token, { limit: 1000 });
      for (const f of files ?? []) paths.add(`${token}/${f.name}`);
    }

    const all = [...paths];
    for (let i = 0; i < all.length; i += 100) {
      const { error } = await supabase.storage.from(BUCKET).remove(all.slice(i, i + 100));
      if (error) throw new Error(error.message);
    }
  } catch {
    fail(
      "We couldn't delete your payment screenshots, so nothing was deleted. Please try again."
    );
  }

  // 2) Delete all records and the login itself
  const { error } = await supabase.rpc("delete_my_account");
  if (error) fail(error.message);

  await supabase.auth.signOut({ scope: "local" });
  redirect(
    `/login?message=${encodeURIComponent("Your account and all of its data were deleted.")}`
  );
}
