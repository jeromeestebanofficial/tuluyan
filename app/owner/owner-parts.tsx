import { Copy } from "../../components/language";
import Link from "next/link";
import { signOut } from "./auth-actions";

export function OwnerHeader({
  title,
  demo = false,
}: {
  title: string;
  demo?: boolean;
}) {
  return (
    <div className="owner-heading">
      <h1>
        <Copy text={title} />
      </h1>
      {!demo && (
        <form action={signOut}>
          <button className="button button-outline" type="submit">
            <Copy text={"Mag-log out"} />
          </button>
        </form>
      )}
    </div>
  );
}

export function OwnerNav() {
  return (
    <nav className="mb-4 flex flex-wrap gap-2" aria-label="Owner navigation">
      <Link className="button button-outline" href="/owner/">
        Dashboard
      </Link>
      <Link className="button button-outline" href="/owner/tenants/">
        <Copy text={"Tenants at rent"} />
      </Link>
      <Link className="button button-outline" href="/owner/stats/">
        Stats
      </Link>
      <Link className="button button-outline" href="/owner/bookings/">
        <Copy text={"Mga booking request"} />
      </Link>
    </nav>
  );
}
