import type { Metadata } from "next";
import { Footer, Header } from "../components/site-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Tuluyan | Bedspaces in Cabanatuan",
    template: "%s | Tuluyan",
  },
  metadataBase: process.env.SITE_URL
    ? new URL(process.env.SITE_URL)
    : undefined,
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
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
