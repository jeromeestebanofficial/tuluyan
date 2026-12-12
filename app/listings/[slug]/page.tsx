import { ListingDetail } from "../../../components/listing-detail";
import { DemoListingDetail } from "../../../components/demo-listings";
import { manilaDate } from "../../../lib/rent";
import { supabaseConfig } from "../../../src/lib/supabase";
import { notFound } from "next/navigation";
import {
  getPublicListing,
  listingTimestamp,
} from "../../../src/lib/public-listings";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const listing = await getPublicListing((await params).slug);
  if (!listing)
    return {
      title: supabaseConfig() ? "Listing unavailable" : "Demo listing",
      robots: { index: false, follow: false },
    };

  const title = listing.id ? listing.name : `${listing.name} (Demo)`;
  const description =
    `${listing.id ? "" : "Fictional demo listing. "}${listing.description}`.slice(
      0,
      200,
    );
  const url = `/listings/${listing.slug}/`;
  const images = [
    { url: `${url}social/`, width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
    robots: listing.id ? undefined : { index: false, follow: false },
  };
}

export default async function ListingPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const now = listingTimestamp();
  const { date } = await searchParams;
  const today = manilaDate();
  if (!supabaseConfig())
    return (
      <DemoListingDetail slug={slug} now={now} today={today} date={date} />
    );
  const listing = await getPublicListing(slug);
  if (!listing) notFound();
  return (
    <ListingDetail listing={listing} now={now} today={today} date={date} />
  );
}
