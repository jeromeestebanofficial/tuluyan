import { cache } from "react";
import { genderLabels, type Listing } from "../../lib/listings";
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
    rooms(label, is_open, vacancy_confirmed_at, beds(is_available, monthly_rent_centavos)),
    photos(url, storage_path, alt_text, sort_order)
  `,
    )
    .eq("is_published", true)
    .eq("admin_hidden", false)
    .order("sort_order", { referencedTable: "photos" })
    .order("id", { referencedTable: "photos" });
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

  return houses.map((house) => ({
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
    photos: house.photos.flatMap((photo) => {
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
