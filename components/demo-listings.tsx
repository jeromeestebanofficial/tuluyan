"use client";

import { Copy } from "./language";
import Link from "next/link";
import { useDemoReservedIds } from "../lib/demo-booking-store";
import { useDemoRentals } from "../app/owner/demo-records";
import type { DemoHouse } from "../lib/demo-rentals";
import { genderLabels, type Listing } from "../lib/listings";
import { listings } from "../lib/mock-data";
import { summarizeVacancy } from "../lib/vacancy";
import { ListingDetail } from "./listing-detail";
import { ListingSearch } from "./listing-search";

export function publicDemoListings(
  houses: DemoHouse[],
  reserved = new Set<string>(),
): Listing[] {
  return houses
    .filter((house) => house.is_published && !house.admin_hidden)
    .map((house) => {
      const rooms = house.rooms
        .filter((room) => room.is_published)
        .map((room) => ({
          ...room,
          beds: room.beds.filter((bed) => bed.is_published),
        }))
        .filter((room) => room.beds.length > 0);
      const vacancy = summarizeVacancy(
        rooms.map((room) => ({
          ...room,
          beds: room.beds.map((bed) => ({
            ...bed,
            is_available: bed.is_available && !reserved.has(bed.id),
          })),
        })),
      );
      const photos = [...house.photos]
        .sort((a, b) => a.sort_order - b.sort_order)
        .flatMap((photo) =>
          photo.is_published && photo.url
            ? [
                {
                  url: photo.url,
                  alt: photo.alt_text,
                  panorama: photo.is_panorama,
                  roomLabel: photo.room_label,
                },
              ]
            : [],
        );
      const fixture = listings.some((item) => item.slug === house.slug);
      return {
        ...vacancy,
        rooms: vacancy.rooms.map((item, index) => ({
          ...item,
          id: rooms[index].id,
          bookableBeds: rooms[index].is_open
            ? rooms[index].beds.map((bed) => ({
                id: bed.id,
                label: bed.label,
                reserved: reserved.has(bed.id),
              }))
            : [],
        })),
        slug: house.slug,
        name: house.name,
        city: house.city,
        location: {
          region:
            house.region_code ??
            (house.city === "Cabanatuan" ? "0300000000" : ""),
          province:
            house.province_code ??
            (house.city === "Cabanatuan" ? "0304900000" : ""),
          city:
            house.city_code ??
            (house.city === "Cabanatuan" ? "0304903000" : ""),
          barangay: house.barangay_code ?? "",
        },
        point:
          house.area_lat != null && house.area_lng != null
            ? { lat: house.area_lat, lng: house.area_lng }
            : undefined,
        inclusions: house.inclusions,
        hasPanorama: house.photos.some(
          (photo) => photo.is_published && photo.is_panorama,
        ),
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
        photos:
          photos.length || !fixture
            ? photos
            : [
                {
                  url: `/discover/${house.slug}.webp`,
                  alt: "Sample photo of a fictional student room",
                  panorama: false,
                  roomLabel: "",
                },
              ],
      };
    });
}

type Props = { today: string; now: number };

export function DemoListingSearch({
  today,
  now,
  favorites,
}: Props & { favorites?: boolean }) {
  const data = useDemoRentals(today);
  const reserved = useDemoReservedIds(data);
  const { houses } = data;
  return (
    <ListingSearch
      listings={publicDemoListings(houses, reserved)}
      now={now}
      today={today}
      favorites={favorites}
    />
  );
}

export function DemoListingDetail({
  today,
  now,
  slug,
  date,
}: Props & { slug: string; date?: string }) {
  const data = useDemoRentals(today);
  const reserved = useDemoReservedIds(data);
  const { houses } = data;
  const listing = publicDemoListings(houses, reserved).find(
    (item) => item.slug === slug,
  );
  if (listing)
    return (
      <ListingDetail listing={listing} now={now} today={today} date={date} />
    );
  return (
    <div className="shell inner-page">
      <section className="panel section-panel">
        <h1>
          <Copy text={"Walang listing na makita"} />
        </h1>
        <p className="muted mt-2">
          <Copy
            text={"Maaaring draft, naka-hide, o nabura ang demo listing."}
          />
        </p>
        <Link className="button button-outline mt-3" href="/">
          <Copy text={"Balik sa search"} />
        </Link>
      </section>
    </div>
  );
}
