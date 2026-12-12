import { BedDouble, House, MapPin, Sparkles } from "lucide-react";
import { ListingSearch } from "../components/listing-search";

import {
  getPublicListings,
  listingTimestamp,
} from "../src/lib/public-listings";
import { supabaseConfig } from "../src/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const listings = await getPublicListings();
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
      {!supabaseConfig() && (
        <p className="demo-banner">
          Demo lang · Fictional ang mga listing na ito.
        </p>
      )}
      <ListingSearch listings={listings} now={listingTimestamp()} />
    </div>
  );
}
