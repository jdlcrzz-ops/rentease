import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy Notice" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Notice">
      <p>
        This Privacy Notice explains how and why {LEGAL.companyName}{" "}
        (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) collects, stores, uses and shares personal
        information when you use {LEGAL.productName} at {LEGAL.website} (the
        &quot;Service&quot;), including the version you install on your phone. It follows
        the Data Privacy Act of 2012 (Republic Act No. 10173) of the Philippines.
      </p>

      <h2>Summary of key points</h2>
      <ul>
        <li>
          <strong>What we collect:</strong> landlord account details, tenant
          details that landlords enter, bills, payment records, payment
          screenshots, and basic technical data.
        </li>
        <li>
          <strong>Sensitive information:</strong> we do not ask for it. Please do
          not enter government ID numbers.
        </li>
        <li>
          <strong>No sale, no outside sources:</strong> we do not sell personal
          information, and we do not collect it from third parties.
        </li>
        <li>
          <strong>Who sees it:</strong> the landlord, the tenant (only their own
          bills), and the service providers that run the app for us.
        </li>
        <li>
          <strong>Your control:</strong> landlords can download their records and
          delete their account themselves. Everyone can use their rights in
          section 9.
        </li>
      </ul>

      <h2>1. Who is responsible</h2>
      <ul>
        <li>
          For the <strong>landlord&apos;s account</strong> (email, login, business
          name), we decide how the data is used. We are the personal information
          controller.
        </li>
        <li>
          For <strong>tenant information</strong> that a landlord enters or
          collects through {LEGAL.productName}, the landlord decides why and how
          it is used. The landlord is the controller, and we process it on the
          landlord&apos;s behalf.
        </li>
      </ul>

      <h2>2. What we collect</h2>
      <ul>
        <li>
          <strong>Landlords:</strong> email address, password (stored in
          scrambled form by our login provider), business name, payment
          instructions, properties, rooms, beds, utility charges, bills and
          payment records, and records of when you accepted our Terms.
        </li>
        <li>
          <strong>Tenants:</strong> full name, mobile number, email, emergency
          contact name and number, move-in and move-out dates, rent, deposit,
          bills, utility shares, payments, and screenshots or photos of payments
          that a tenant uploads. These images can show account names, numbers and
          reference codes.
        </li>
        <li>
          <strong>Technical data:</strong> basic server logs, IP address and a
          cookie that keeps a person signed in.
        </li>
      </ul>
      <p>
        Landlords and tenants give us this information directly. We do not
        collect personal information from other sources. We do not intentionally
        process sensitive personal information, and we ask landlords not to
        enter government ID numbers or similar details.
      </p>

      <h2>3. Why we use it</h2>
      <ul>
        <li>to create and manage accounts, and to sign people in;</li>
        <li>to provide the service: tracking rooms, tenants, bills, utility shares and payments;</li>
        <li>to let tenants see their own bills and send proof of payment;</li>
        <li>to help landlords prepare payment reminders (landlords send them, not us);</li>
        <li>to answer questions, send service messages and handle account requests;</li>
        <li>to keep the service secure, prevent misuse and fix problems;</li>
        <li>to meet legal obligations.</li>
      </ul>
      <p>
        We process information because it is needed to provide the Service you
        asked for, because you gave consent (for example when you accept our
        Terms), because the law requires it, or for our legitimate interest in
        keeping the Service safe and working.
      </p>

      <h2>4. Who we share it with</h2>
      <ul>
        <li>
          <strong>Landlords and their staff:</strong> see the records of their
          own business.
        </li>
        <li>
          <strong>Tenants:</strong> see only their own bills, through a private
          link that the landlord shares. Anyone who has the link can open that
          page, so tenants should not share it.
        </li>
        <li>
          <strong>Service providers</strong> that store and run the Service for
          us, under their own security commitments: Supabase (database, login
          and file storage) and Vercel (website hosting). We may add others,
          such as an email delivery provider, and will keep this notice up to
          date.
        </li>
        <li>
          <strong>Legal reasons:</strong> when required by law, a court or a
          government authority.
        </li>
        <li>
          <strong>Business changes:</strong> if the business is sold or merged,
          information may be transferred to the new owner, who must honor this
          notice.
        </li>
      </ul>
      <p>We do not sell personal information.</p>

      <h2>5. Storage outside the Philippines</h2>
      <p>
        Our providers may store or process data in data centers outside the
        Philippines, including in Singapore and the United States. We choose
        providers that apply security safeguards, and we remain responsible for
        personal information we pass to them.
      </p>

      <h2>6. How long we keep it</h2>
      <p>
        We keep information while the landlord&apos;s account is active. Landlords
        should keep tenant records only as long as needed for rent, tax and
        legal purposes. When a landlord deletes their account, we delete the
        business&apos;s records and payment screenshots. Copies in system backups
        are kept only for a short time until they are overwritten, and are not
        used for anything else. We may keep limited information longer if the
        law requires it, or to prevent fraud or settle a dispute.
      </p>

      <h2>7. How we keep it safe</h2>
      <p>
        Data is sent over encrypted connections. Each business can only access
        its own records. Payment screenshots are stored privately, and the
        database enforces who can see what. No system is perfectly secure, and we
        cannot guarantee that no one will ever defeat our safeguards. If a
        personal data breach occurs that requires notification, we will notify
        the affected landlords and the National Privacy Commission as the law
        requires.
      </p>

      <h2>8. Children</h2>
      <p>
        {LEGAL.productName} is for adults. We do not knowingly collect data from
        anyone under 18. If you believe a child&apos;s information was given to us,
        email {LEGAL.contactEmail} and we will delete it.
      </p>

      <h2>9. Your rights</h2>
      <p>Under the Data Privacy Act, you may:</p>
      <ul>
        <li>be informed about how your personal data is processed;</li>
        <li>object to the processing of your data;</li>
        <li>access your data and ask for a copy;</li>
        <li>ask us to correct wrong or outdated data;</li>
        <li>ask us to suspend, block, remove or delete your data;</li>
        <li>receive your data in a commonly used format (data portability);</li>
        <li>claim compensation if you were harmed by unlawful use of your data;</li>
        <li>file a complaint with the National Privacy Commission.</li>
      </ul>
      <p>
        <strong>Landlords</strong> can do much of this themselves: open
        &quot;Account and data&quot; in the app to download their records, and to delete
        their account and all of its data. To change account details, update
        them in the app or email us.
      </p>
      <p>
        <strong>Tenants:</strong> please contact your landlord first, because the
        landlord decides how your information is used. You can also write to us
        at {LEGAL.contactEmail} and we will help.
      </p>
      <p>
        <strong>Withdrawing consent:</strong> where we rely on your consent, you
        can withdraw it at any time by emailing us. This does not affect
        processing that already happened. Without some information we may not be
        able to provide the Service. We may keep limited information where the
        law allows or requires it.
      </p>

      <h2>10. Cookies and Do-Not-Track</h2>
      <p>
        We use only the cookie that keeps you signed in. We do not currently use
        advertising or analytics trackers. We do not respond to Do-Not-Track
        browser signals, because there is no agreed standard. If this changes, we
        will update this notice.
      </p>

      <h2>11. Changes to this notice</h2>
      <p>
        We may update this notice. The date at the top shows when it was last
        changed. If we make important changes, we will tell account owners in the
        app or by email.
      </p>

      <h2>12. Contact us</h2>
      <p>
        Questions, requests or complaints about your personal data can be sent
        to our privacy contact:
      </p>
      <p>
        {LEGAL.companyName}
        <br />
        {LEGAL.address}
        <br />
        {LEGAL.contactEmail}
      </p>
      <p>
        You also have the right to file a complaint with the National Privacy
        Commission at privacy.gov.ph.
      </p>
    </LegalPage>
  );
}
