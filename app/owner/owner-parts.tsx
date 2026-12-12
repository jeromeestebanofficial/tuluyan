import Link from "next/link";
import { signOut } from "./auth-actions";

export function BackendMissing() {
  return (
    <div className="shell inner-page">
      <section className="panel section-panel owner-auth">
        <h1>Backend not configured</h1>
        <p className="muted mt-2">
          Kailangan ng Supabase setup para mag-log in at mag-manage ng listings.
        </p>
        <Link className="button button-outline mt-4" href="/">
          Tingnan ang demo listings
        </Link>
      </section>
    </div>
  );
}

export function OwnerHeader({ title }: { title: string }) {
  return (
    <div className="owner-heading">
      <h1>{title}</h1>
      <form action={signOut}>
        <button className="button button-outline" type="submit">
          Mag-log out
        </button>
      </form>
    </div>
  );
}
