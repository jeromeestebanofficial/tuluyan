import { Copy } from "../../components/language";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What Tuluyan stores, what appears in public listings, and how to request changes.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  const contact = process.env.TULUYAN_CONTACT_EMAIL?.trim();
  const email =
    contact && /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contact)
      ? contact
      : null;
  return (
    <article className="shell inner-page legal-page">
      <h1>
        <Copy text={"Privacy policy"} />
      </h1>
      <p>
        <Copy
          text={
            "Tuluyan is a nationwide boarding-house directory and owner record tracker."
          }
        />
      </p>
      <section>
        <h2>
          <Copy text={"Public listings"} />
        </h2>
        <p>
          <Copy
            text={
              "Makikita ng visitors ang published descriptions, photos, approximate location, prices, and vacancy. Contact details appear if the owner publishes a Messenger username or chooses to share a phone number. Keep exact addresses, IDs, and private contact details out of public text and photos."
            }
          />
        </p>
      </section>
      <section>
        <h2>
          <Copy text={"Accounts and owner records"} />
        </h2>
        <p>
          <Copy
            text={
              "Supabase handles owner authentication and stores listing and owner records. Owners can keep tenant names, contact details, assignments, and rent notes in their private workspace. Tuluyan admins manage public listings and manual owner-plan records. Put only the information needed for managing the tenancy in the tracker."
            }
          />
        </p>
      </section>
      <section>
        <h2>
          <Copy text={"Visits, contact taps, and browser storage"} />
        </h2>
        <p>
          <Copy
            text={
              "Tuluyan counts listing views and clicks on Messenger, Call, and SMS. A count records the listing, action, and time. Messenger and your phone or SMS app handle messages and calls under their own privacy practices. We use session cookies for login. Demo edits and sample account data stay in browser storage, which you can clear in your browser settings."
            }
          />
        </p>
      </section>
      <section>
        <h2>
          <Copy text="Booking privacy" />
        </h2>
        <p>
          <Copy text="Booking privacy details" />
        </p>
      </section>
      <section>
        <h2>
          <Copy text={"Corrections and deletion"} />
        </h2>
        <p>
          <Copy
            text={
              "Owners can update their dashboard records. Contact the listing owner about tenant records they added. Deleted data can remain in backups until those copies expire."
            }
          />
        </p>
        <p>
          {email ? (
            <>
              <Copy text={"For account or privacy requests, email"} />{" "}
              <a className="text-link" href={`mailto:${email}`}>
                {email}
              </a>
              .
            </>
          ) : (
            <Copy text="For account or privacy requests, use the operator contact provided during onboarding." />
          )}
        </p>
      </section>
    </article>
  );
}
