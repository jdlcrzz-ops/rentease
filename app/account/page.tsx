import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { InstallApp } from "@/components/install-app";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { deleteAccount } from "./actions";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default function AccountPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="md-page md-muted">Loading...</p>}>
      <Account searchParams={searchParams} />
    </Suspense>
  );
}

async function Account({ searchParams }: Props) {
  await connection();
  const { error, message } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: org } = await supabase
    .from("organizations")
    .select("id, name")
    .limit(1)
    .maybeSingle();

  return (
    <main className="md-page">
      <Link href="/dashboard" className="md-btn md-btn-tonal md-btn-sm">
        &larr; Back
      </Link>

      <header className="mb-6 mt-5">
        <h1 className="md-display">Account and data</h1>
        <p className="md-muted mt-2">
          {user.email}
          {org ? ` · ${org.name}` : ""}
        </p>
      </header>

      {error && <p className="md-banner-error mb-4">{error}</p>}
      {message && <p className="md-banner-ok mb-4">{message}</p>}

      <div className="md-stack" style={{ gap: 24 }}>
        <InstallApp />

        {org && (
          <section className="md-card md-stack">
            <h2 className="md-title">Download your data</h2>
            <p className="md-muted text-sm">
              Your records belong to you. Download them for your own files, for
              tax or legal needs, or to move to another system.
            </p>
            <div className="flex flex-wrap gap-2">
              <a href="/account/export?type=tenants" download className="md-btn md-btn-tonal md-btn-sm">
                Tenants (CSV)
              </a>
              <a href="/account/export?type=bills" download className="md-btn md-btn-tonal md-btn-sm">
                Bills (CSV)
              </a>
              <a href="/account/export?type=payments" download className="md-btn md-btn-tonal md-btn-sm">
                Payments (CSV)
              </a>
              <a href="/account/export?type=all" download className="md-btn md-btn-outlined md-btn-sm">
                Everything (JSON)
              </a>
            </div>
            <p className="md-muted text-xs">
              CSV files open in Excel or Google Sheets. Tenants&apos; private link
              codes are not included.
            </p>
          </section>
        )}

        <section className="md-card md-stack">
          <h2 className="md-title">Privacy and terms</h2>
          <p className="md-muted text-sm">
            Read how your data is handled in our{" "}
            <Link href="/privacy" className="md-link">
              Privacy Notice
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="md-link">
              Terms
            </Link>
            .
          </p>
        </section>

        <section className="md-card md-stack">
          <h2 className="md-title">Delete my account</h2>
          <p className="md-muted text-sm">
            This permanently deletes your login
            {org ? `, your business "${org.name}"` : ""} and everything in it:
            properties, rooms, beds, tenants, bills, payments and payment
            screenshots. It cannot be undone. Any paid time left on your
            subscription is lost.
          </p>
          <p className="md-muted text-sm">
            Download your data first. You may need to keep some rent and tax
            records for your own legal reasons, and that is your responsibility.
          </p>

          <details>
            <summary className="md-btn md-btn-danger md-btn-sm">
              I want to delete my account
            </summary>
            <form action={deleteAccount} className="md-stack mt-4">
              <label className="md-field">
                <input name="confirm" placeholder=" " autoComplete="off" required />
                <span>Type DELETE to confirm</span>
              </label>
              <label className="md-field">
                <input
                  name="password"
                  type="password"
                  placeholder=" "
                  autoComplete="current-password"
                  required
                />
                <span>Your password</span>
              </label>
              <button className="md-btn md-btn-danger md-btn-sm">
                Delete everything permanently
              </button>
            </form>
          </details>
        </section>

        <form action={signOut}>
          <button className="md-btn md-btn-outlined md-btn-sm">Sign out</button>
        </form>
      </div>
    </main>
  );
}
