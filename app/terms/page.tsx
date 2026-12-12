import { Copy } from "../../components/language";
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
      <h1>
        <Copy text={"Terms of use"} />
      </h1>
      <p>
        <Copy
          text={
            "Gamitin ang Tuluyan para maghanap o mag-manage ng bedspaces. Listings, rent amounts, and vacancy can change, so confirm details directly with the owner."
          }
        />
      </p>
      <section>
        <h2>
          <Copy text={"Viewings, verification, and payments"} />
        </h2>
        <p>
          <Copy
            text={
              "A Verified badge means a Tuluyan admin visited the property in person. Check the space, the owner or caretaker’s authority, and the rental agreement yourself. Huwag magpadala ng reservation fee sa hindi mo pa nakikilala. Renters and owners arrange rental agreements and pay each other directly."
            }
          />
        </p>
      </section>
      <section>
        <h2>
          <Copy text={"Owner responsibilities"} />
        </h2>
        <p>
          <Copy
            text={
              "Publish accurate details and photos you have permission to share. Confirm or update vacancy when it changes. Keep private tenant information in the owner workspace and record only what you need. Tuluyan can hide misleading or unsafe listings."
            }
          />
        </p>
      </section>
      <section>
        <h2>
          <Copy text="Booking terms" />
        </h2>
        <p>
          <Copy text="Booking terms details" />
        </p>
      </section>
      <section>
        <h2>
          <Copy text={"Rent tracking and owner plans"} />
        </h2>
        <p>
          <Copy
            text={
              "Rent entries and reminders are for recordkeeping. The ₱399 monthly owner plan is tracked manually when a payment is received separately by GCash or cash. Tuluyan does not collect or process money through the app."
            }
          />
        </p>
      </section>
    </article>
  );
}
