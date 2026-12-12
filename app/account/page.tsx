import Link from "next/link";
import { Copy } from "../../components/language";
import { ownerClient } from "../../src/lib/supabase-server";

export default async function AccountPage() {
  const client = await ownerClient();
  const session = await client?.auth.getUser();
  return (
    <div className="shell inner-page">
      <section className="panel section-panel">
        <h1>
          <Copy text="Account" />
        </h1>
        <div className="flex flex-wrap gap-2 mt-3">
          <Link
            className="button button-primary"
            href={session?.data.user ? "/owner/" : "/owner/login/"}
          >
            <Copy
              text={session?.data.user ? "Owner dashboard" : "Mag-log in"}
            />
          </Link>
          <Link className="button button-primary" href="/bookings/">
            <Copy text="Mga booking ko" />
          </Link>
          <Link className="button button-outline" href="/admin/">
            <Copy text="Admin access" />
          </Link>
        </div>
        <p className="muted mt-3">
          <Copy text="Makikita sa Hanap ang mga naka-save at kamakailang tiningnang listing." />
        </p>
        <div className="mt-4">
          <button className="button button-outline" disabled>
            <Copy text="Search alerts" />
          </button>
          <p className="muted">
            <Copy text="Wala pang automatic alerts para sa saved searches." />
          </p>
        </div>
      </section>
    </div>
  );
}
