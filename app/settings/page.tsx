import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireOrg } from "@/lib/org";
import { saveSettings } from "./actions";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default function SettingsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="md-page md-muted">Loading...</p>}>
      <Settings searchParams={searchParams} />
    </Suspense>
  );
}

async function Settings({ searchParams }: Props) {
  await connection();
  const { error, message } = await searchParams;
  const { supabase, orgId, orgName } = await requireOrg();

  const { data: org } = await supabase
    .from("organizations")
    .select("proration_mode")
    .eq("id", orgId)
    .maybeSingle();

  return (
    <main className="md-page">
      <Link href="/dashboard" className="md-btn md-btn-tonal md-btn-sm">
        &larr; Dashboard
      </Link>
      <header className="mb-6 mt-5">
        <p className="md-label md-muted">{orgName}</p>
        <h1 className="md-display">Settings</h1>
      </header>

      {error && <p className="md-banner-error mb-4">{error}</p>}
      {message && <p className="md-banner-ok mb-4">{message}</p>}

      <form action={saveSettings} className="md-card md-stack">
        <h2 className="md-title">Rent for a part of a month</h2>
        <p className="md-muted text-sm">
          What should a tenant pay in the month they move in or move out?
        </p>
        <label className="md-labeled">
          <span>Rent rule</span>
          <select name="proration_mode" defaultValue={org?.proration_mode ?? "none"}>
            <option value="none">Always charge the full month</option>
            <option value="first_and_last">Charge by the days stayed (first and last month)</option>
          </select>
        </label>
        <p className="md-muted text-sm">
          Example with &quot;by the days stayed&quot;: a tenant paying ₱3,000 who moves in on the
          11th of a 30-day month is billed ₱2,000 (20 of 30 days) for that month. The
          same rule shortens the last month when someone moves out, as long as that
          bill has no payment yet. This only affects bills created after you save.
          Make sure it matches what your tenants agreed to.
        </p>
        <button className="md-btn md-btn-filled md-btn-sm">Save</button>
      </form>
    </main>
  );
}
