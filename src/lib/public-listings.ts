import { cookies } from "next/headers";
import { demoVacancyCookie } from "../../lib/demo-rentals";
import { cache } from "react";
import { genderLabels, type Listing } from "../../lib/listings";
import { listings } from "../../lib/mock-data";
import { summarizeVacancy } from "../../lib/vacancy";
import { createSupabaseClient, PHOTO_BUCKET } from "./supabase";

type Client = NonNullable<ReturnType<typeof createSupabaseClient>>;

function publicQuery(client: Client) {
  return client
    .from("houses")
    .select(
      `
    id, slug, name, city, barangay, landmark, school, gender_policy, description, amenities,
    house_rules, admin_visited_at, messenger_handle, public_phone,
    rooms(label, is_open, vacancy_confirmed_at, beds(is_available, monthly_rent_centavos)),
    photos(url, storage_path, alt_text, sort_order)
  `,
    )
    .eq("is_published", true);
}

type PublicHouse = NonNullable<
  Awaited<ReturnType<typeof publicQuery>>["data"]
>[number];

async function toListings(
  client: Client,
  houses: PublicHouse[],
  coverOnly: boolean,
): Promise<Listing[]> {
  const photoSets = houses.map((house) => {
    const photos = house.photos.sort((a, b) => a.sort_order - b.sort_order);
    return coverOnly ? photos.slice(0, 1) : photos;
  });
  const paths = photoSets.flatMap((photos) =>
    photos.flatMap((photo) => photo.storage_path ?? []),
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

  return houses.map((house, index) => ({
    id: house.id,
    slug: house.slug,
    name: house.name,
    city: house.city,
    barangay: house.barangay,
    landmark: house.landmark,
    school: house.school,
    gender: genderLabels[house.gender_policy],
    ...summarizeVacancy(house.rooms),
    adminVisited: Boolean(house.admin_visited_at),
    theme: "sage",
    description: house.description,
    amenities: house.amenities,
    rules: house.house_rules,
    messenger: house.messenger_handle,
    phone: house.public_phone,
    photos: photoSets[index].flatMap((photo) => {
      const url = photo.storage_path
        ? signed.get(photo.storage_path)
        : photo.url;
      return url && /^https?:\/\//i.test(url)
        ? [{ url, alt: photo.alt_text }]
        : [];
    }),
  }));
}

export function listingTimestamp() {
  return Date.now();
}

async function getDemoListings() {
  const raw = (await cookies()).get(demoVacancyCookie)?.value;
  if (!raw) return listings;
  try {
    const entries: unknown = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(entries)) return listings;
    return listings.map((listing) => {
      const entry = entries.find((item) => item?.slug === listing.slug);
      if (
        !entry ||
        !Number.isInteger(entry.count) ||
        entry.count < 0 ||
        entry.count > listing.beds + 2 ||
        typeof entry.confirmed !== "string" ||
        !Number.isFinite(Date.parse(entry.confirmed))
      )
        return listing;
      return {
        ...listing,
        beds: entry.count,
        confirmed: entry.confirmed,
        rooms: [
          { label: "Room A", beds: entry.count, confirmed: entry.confirmed },
        ],
      };
    });
  } catch {
    return listings;
  }
}

export async function getPublicListings() {
  const client = createSupabaseClient();
  if (!client) return getDemoListings();
  const results: Listing[] = [];
  const pageSize = 100;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await publicQuery(client)
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error) throw new Error(`Could not load listings: ${error.code}`);
    results.push(...(await toListings(client, data, true)));
    if (data.length < pageSize) return results;
  }
}

export const getPublicListing = cache(async (slug: string) => {
  const client = createSupabaseClient();
  if (!client)
    return (
      (await getDemoListings()).find((listing) => listing.slug === slug) ?? null
    );

  const { data, error } = await publicQuery(client)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load listing: ${error.code}`);
  return data ? (await toListings(client, [data], false))[0] : null;
});
