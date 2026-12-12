import type { Metadata } from "next";
import { BedDouble, House, MapPin, ShieldAlert, Sparkles } from "lucide-react";
import { DemoListingSearch } from "../components/demo-listings";
import { manilaDate } from "../lib/rent";
import { ListingSearch } from "../components/listing-search";

import {
  getPublicListings,
  listingTimestamp,
} from "../src/lib/public-listings";
import { supabaseConfig } from "../src/lib/supabase";

const description =
  "Find boarding houses and bedspaces near your school in Cabanatuan, Nueva Ecija.";
export const metadata: Metadata = {
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Tuluyan",
    locale: "en_PH",
    url: "/",
    title: "Tuluyan | Bedspaces in Cabanatuan",
    description,
    images: [
      {
        url: "/social/",
        width: 1200,
        height: 630,
        alt: "Tuluyan | Bedspaces in Cabanatuan",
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
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-content">
          <p className="hero-location">
            <MapPin size={16} aria-hidden="true" /> Cabanatuan, Nueva Ecija
          </p>
          <h1 id="home-title">
            Find your
            <br className="hidden sm:block" /> next <em>tuluyan.</em>
          </h1>
          <p className="hero-copy">
            Maghanap ng boarding house o bedspace malapit sa school.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-arch">
            <House className="hero-house" strokeWidth={1.2} />
            <BedDouble className="hero-bed" strokeWidth={1.5} />
          </div>
          <Sparkles className="hero-sparkles" strokeWidth={1.25} />
          <div className="hero-orbit" />
        </div>
      </section>
      {demo && (
        <p className="demo-banner">
          Demo lang · Fictional ang mga listing na ito.
        </p>
      )}
      <section className="safety-note mt-4" aria-labelledby="browse-safety">
        <ShieldAlert size={22} className="shrink-0" aria-hidden="true" />
        <div>
          <h2 id="browse-safety">Ingat sa scam</h2>
          <p>
            Bisitahin muna ang property at kilalanin ang owner o caretaker bago
            magpadala ng pera.
          </p>
        </div>
      </section>
      {demo ? (
        <DemoListingSearch now={now} today={manilaDate()} />
      ) : (
        <ListingSearch listings={listings} now={now} />
      )}
    </div>
  );
}
