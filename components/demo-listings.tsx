"use client";

import Link from "next/link";
import { useDemoRentals } from "../app/owner/demo-data";
import type { DemoHouse } from "../lib/demo-rentals";
import { genderLabels, type Listing } from "../lib/listings";
import { listings } from "../lib/mock-data";
import { summarizeVacancy } from "../lib/vacancy";
import { ListingDetail } from "./listing-detail";
import { ListingSearch } from "./listing-search";

function publicDemoListings(houses: DemoHouse[]): Listing[] {
  return houses
    .filter((house) => house.is_published && !house.admin_hidden)
    .map((house) => ({
      ...summarizeVacancy(
        house.rooms
          .filter((room) => room.is_published)
          .map((room) => ({
            ...room,
            beds: room.beds.filter((bed) => bed.is_published),
          })),
      ),
      slug: house.slug,
      name: house.name,
      city: house.city,
      barangay: house.barangay,
      landmark: house.landmark,
      school: house.school,
      gender: genderLabels[house.gender_policy],
      adminVisited: Boolean(house.admin_visited_at),
      description: house.description,
      amenities: house.amenities,
      rules: house.house_rules,
      theme:
        listings.find((listing) => listing.slug === house.slug)?.theme ??
        "sage",
      photos: house.photos.flatMap((photo) =>
        photo.is_published && photo.url
          ? [{ url: photo.url, alt: photo.alt_text }]
          : [],
      ),
    }));
}

type Props = { today: string; now: number };

export function DemoListingSearch({ today, now }: Props) {
  const { houses } = useDemoRentals(today);
  return <ListingSearch listings={publicDemoListings(houses)} now={now} />;
}

export function DemoListingDetail({
  today,
  now,
  slug,
}: Props & { slug: string }) {
  const { houses } = useDemoRentals(today);
  const listing = publicDemoListings(houses).find((item) => item.slug === slug);
  if (listing) return <ListingDetail listing={listing} now={now} />;
  return (
    <div className="shell inner-page">
      <section className="panel section-panel">
        <h1>Walang listing na makita</h1>
        <p className="muted mt-2">
          Maaaring draft, naka-hide, o nabura ang demo listing.
        </p>
        <Link className="button button-outline mt-3" href="/">
          Balik sa search
        </Link>
      </section>
    </div>
  );
}
