import type { Metadata } from "next";
import { Footer, Header } from "../components/site-chrome";
import { siteOrigin } from "../src/lib/site";
import { supabaseConfig } from "../src/lib/supabase";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Tuluyan | Bedspaces in Cabanatuan",
    template: "%s | Tuluyan",
  },
  metadataBase: siteOrigin(),
  robots: supabaseConfig() ? undefined : { index: false, follow: false },
  description: "Find boarding houses and bedspaces in Cabanatuan, Nueva Ecija.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
