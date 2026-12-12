import { cache } from "react";
import { genderLabels, type Listing } from "../../lib/listings";
import { listingLocation } from "../../lib/locations";
import { listings } from "../../lib/mock-data";
import { summarizeVacancy } from "../../lib/vacancy";
import { createSupabaseClient, PHOTO_BUCKET } from "./supabase";

type Client = NonNullable<ReturnType<typeof createSupabaseClient>>;

function publicQuery(client: Client, coverOnly = false) {
  const query = client
    .from("houses")
    .select(
      `
    id, slug, name, city, barangay, landmark, school, gender_policy, description, amenities,
    house_rules, admin_visited_at, messenger_handle, public_phone,
    region_code, province_code, city_code, barangay_code, area_lat, area_lng, inclusions,
    rooms(id, label, is_open, vacancy_confirmed_at, beds(id, label, is_available, monthly_rent_centavos)),
    photos(url, storage_path, alt_text, sort_order, is_panorama, room_label), panoramas:photos(id)
  `,
    )
    .eq("is_published", true)
    .eq("admin_hidden", false)
    .order("sort_order", { referencedTable: "photos" })
    .order("id", { referencedTable: "photos" })
    .eq("panoramas.is_panorama", true)
    .limit(1, { referencedTable: "panoramas" });
  return coverOnly ? query.limit(1, { referencedTable: "photos" }) : query;
}

type PublicHouse = NonNullable<
  Awaited<ReturnType<typeof publicQuery>>["data"]
>[number];

async function toListings(
  client: Client,
  houses: PublicHouse[],
): Promise<Listing[]> {
  const paths = houses.flatMap((house) =>
    house.photos.flatMap((photo) => photo.storage_path ?? []),
  );
  const signed = new Map<string, string>();
  for (let offset = 0; offset < paths.length; offset += 100) {
    const { data } = await client.storage
      .from(PHOTO_BUCKET)
      .createSignedUrls(paths.slice(offset, offset + 100), 900);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
    }
  }

  const reserved = new Set<string>();
  if (houses.length) {
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await client
        .rpc("public_reserved_beds", {
          listing_ids: houses.map(({ id }) => id),
        })
        .order("bed_id")
        .range(offset, offset + 999);
      if (error) throw new Error("Could not load reservations");
      for (const row of data) reserved.add(row.bed_id);
      if (data.length < 1000) break;
    }
  }
  return houses.map((house) => {
    const rooms = house.rooms.filter((room) => room.beds.length > 0);
    const vacancy = summarizeVacancy(
      rooms.map((room) => ({
        ...room,
        beds: room.beds.map((bed) => ({
          ...bed,
          is_available: bed.is_available && !reserved.has(bed.id),
        })),
      })),
    );
    return {
      id: house.id,
      slug: house.slug,
      name: house.name,
      city: house.city,
      location: listingLocation(house),
      point:
        house.area_lat !== null && house.area_lng !== null
          ? { lat: house.area_lat, lng: house.area_lng }
          : undefined,
      inclusions: house.inclusions,
      hasPanorama: house.panoramas.length > 0,
      barangay: house.barangay,
      landmark: house.landmark,
      school: house.school,
      gender: genderLabels[house.gender_policy],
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
      adminVisited: Boolean(house.admin_visited_at),
      theme: "sage",
      description: house.description,
      amenities: house.amenities,
      rules: house.house_rules,
      messenger: house.messenger_handle,
      phone: house.public_phone,
      photos: house.photos.flatMap((photo) => {
        const url = photo.storage_path
          ? signed.get(photo.storage_path)
          : photo.url;
        return url && /^https?:\/\//i.test(url)
          ? [
              {
                url,
                alt: photo.alt_text,
                panorama: photo.is_panorama,
                roomLabel: photo.room_label,
              },
            ]
          : [];
      }),
    };
  });
}

export function listingTimestamp() {
  return Date.now();
}

export async function getPublicListings() {
  const client = createSupabaseClient();
  if (!client) return listings;
  const results: Listing[] = [];
  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await publicQuery(client, true)
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Could not load listings: ${error.code}`);
    results.push(...(await toListings(client, data)));
    if (data.length < pageSize) return results;
  }
}

export const getPublicListing = cache(async (slug: string) => {
  const client = createSupabaseClient();
  if (!client) return listings.find((listing) => listing.slug === slug) ?? null;

  const { data, error } = await publicQuery(client)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load listing: ${error.code}`);
  return data ? (await toListings(client, [data]))[0] : null;
});
