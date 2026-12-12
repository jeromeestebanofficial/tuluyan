import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "What renters and listing owners should know when using Tuluyan.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <article className="shell inner-page legal-page">
      <h1>Terms of use</h1>
      <p>
        Gamitin ang Tuluyan para maghanap o mag-manage ng bedspaces. Listings,
        rent amounts, and vacancy can change, so confirm details directly with
        the owner.
      </p>
      <section>
        <h2>Viewings, verification, and payments</h2>
        <p>
          A Verified badge means a Tuluyan admin visited the property in person.
          Check the space, the owner or caretaker’s authority, and the rental
          agreement yourself. Huwag magpadala ng reservation fee sa hindi mo pa
          nakikilala. Renters and owners arrange rental agreements and pay each
          other directly.
        </p>
      </section>
      <section>
        <h2>Owner responsibilities</h2>
        <p>
          Publish accurate details and photos you have permission to share.
          Confirm or update vacancy when it changes. Keep private tenant
          information in the owner workspace and record only what you need.
          Tuluyan can hide misleading or unsafe listings.
        </p>
      </section>
      <section>
        <h2>Rent tracking and owner plans</h2>
        <p>
          Rent entries and reminders are for recordkeeping. The ₱399 monthly
          owner plan is tracked manually when a payment is received separately
          by GCash or cash. Tuluyan does not collect or process money through
          the app.
        </p>
      </section>
    </article>
  );
}
