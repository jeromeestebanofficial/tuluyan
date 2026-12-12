import type { Metadata } from "next";
import { DemoListingSearch } from "../../components/demo-listings";
import { ListingSearch } from "../../components/listing-search";
import { manilaDate } from "../../lib/rent";
import {
  getPublicListings,
  listingTimestamp,
} from "../../src/lib/public-listings";
import { supabaseConfig } from "../../src/lib/supabase";

export const metadata: Metadata = {
  title: "Favorites",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const today = manilaDate();
  const now = listingTimestamp();
  return (
    <div className="shell inner-page favorites-page">
      {supabaseConfig() ? (
        <ListingSearch
          listings={await getPublicListings()}
          now={now}
          today={today}
          favorites
        />
      ) : (
        <DemoListingSearch now={now} today={today} favorites />
      )}
    </div>
  );
}
