import Link from "next/link";
import { redirect } from "next/navigation";
import { Copy } from "../../components/language";
import { ownerClient } from "../../src/lib/supabase-server";
import { LanguageSettings } from "../../components/language-settings";

export default async function AccountPage() {
  const client = await ownerClient();
  if (client && !(await client.auth.getUser()).data.user) redirect("/login/");
  return (
    <div className="shell inner-page auth-page">
      <section className="panel section-panel owner-auth">
        <h1>
          <Copy text="Mga setting" en="Settings" />
        </h1>
        <LanguageSettings />
        <div className="flex flex-wrap gap-2 mt-4">
          <Link className="button button-outline" href="/favorites/">
            <Copy text="Mga paborito" en="Favorites" />
          </Link>
          <Link className="button button-outline" href="/bookings/">
            <Copy text="Mga booking ko" en="My bookings" />
          </Link>
        </div>
        <p className="muted mt-4">
          <Copy
            text="Sa browser na ito naka-save ang mga paboritong listing. Wala pang automatic search alerts."
            en="Favorites are saved in this browser. Automatic search alerts aren’t available yet."
          />
        </p>
      </section>
    </div>
  );
}
