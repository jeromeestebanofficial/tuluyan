import type { Metadata } from "next";
import { Footer, Header } from "../components/site-chrome";
import { siteOrigin } from "../src/lib/site";
import { supabaseConfig } from "../src/lib/supabase";
import { cookies } from "next/headers";
import { Copy, LanguageProvider } from "../components/language";
import {
  languageKey,
  languagePreference,
  resolveLanguage,
} from "../lib/language";
import { ownerClient } from "../src/lib/supabase-server";
import { getAccountRole } from "../src/lib/account";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Tuluyan | Bedspaces in the Philippines",
    template: "%s | Tuluyan",
  },
  metadataBase: siteOrigin(),
  robots: supabaseConfig() ? undefined : { index: false, follow: false },
  description: "Find boarding houses and bedspaces across the Philippines.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const client = cookieStore
    .getAll()
    .some(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name))
    ? await ownerClient()
    : null;
  const session = await client?.auth.getUser();
  const profile = languagePreference(
    session?.data.user?.user_metadata.language,
  );
  const user = session?.data.user;
  const role = client && user ? await getAccountRole(client, user) : null;
  const unread =
    user && client
      ? await client
          .from("booking_notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .is("read_at", null)
      : null;
  const initial = resolveLanguage(profile, cookieStore.get(languageKey)?.value);
  return (
    <html lang={initial}>
      <body>
        <LanguageProvider initial={initial} profile={profile}>
          <a className="skip-link" href="#main-content">
            <Copy text="Skip to content" />
          </a>
          <Header
            unread={unread?.count ?? 0}
            role={role}
            initial={user?.email?.charAt(0).toUpperCase()}
            demo={!supabaseConfig()}
          />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
