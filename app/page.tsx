import { Copy } from "../components/language";
import type { Metadata } from "next";
import { ShieldAlert } from "../components/solar-icons";
import { DemoListingSearch } from "../components/demo-listings";
import { manilaDate } from "../lib/rent";
import { ListingSearch } from "../components/listing-search";

import {
  getPublicListings,
  listingTimestamp,
} from "../src/lib/public-listings";
import { supabaseConfig } from "../src/lib/supabase";

const description =
  "Find boarding houses and bedspaces near your school across the Philippines.";
export const metadata: Metadata = {
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Tuluyan",
    locale: "en_PH",
    url: "/",
    title: "Tuluyan | Bedspaces in the Philippines",
    description,
    images: [
      {
        url: "/social/",
        width: 1200,
        height: 630,
        alt: "Tuluyan | Bedspaces in the Philippines",
      },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/social/"] },
};

export const dynamic = "force-dynamic";

export default async function Home() {
  const demo = !supabaseConfig();
  const now = listingTimestamp();
  const listings = demo ? [] : await getPublicListings();
  return (
    <div className="shell home">
      {demo ? (
        <DemoListingSearch now={now} today={manilaDate()} />
      ) : (
        <ListingSearch listings={listings} now={now} today={manilaDate()} />
      )}
      {demo && (
        <p className="demo-banner">
          <Copy text="Demo lang · Fictional ang mga listing na ito." />
        </p>
      )}
      <section className="safety-note mt-4" aria-labelledby="browse-safety">
        <ShieldAlert size={22} className="shrink-0" aria-hidden="true" />
        <div>
          <h2 id="browse-safety">
            <Copy text={"Ingat sa scam"} />
          </h2>
          <p>
            <Copy
              text={
                "Bisitahin muna ang property at kilalanin ang owner o caretaker bago magpadala ng pera."
              }
            />
          </p>
        </div>
      </section>
    </div>
  );
}
