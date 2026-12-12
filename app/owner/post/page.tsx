import { manilaDate } from "../../../lib/rent";
import { listingLocation } from "../../../lib/locations";
import { getOwnerSession } from "../../../src/lib/owner";
import { getPublicListings } from "../../../src/lib/public-listings";
import { OwnerSetup } from "../house-forms";
import { DemoQuickPost, QuickPost } from "./quick-post";

export default async function PostPage() {
  const session = await getOwnerSession();
  if (!session) return <DemoQuickPost today={manilaDate()} />;
  if (!session.owner)
    return (
      <div className="shell inner-page">
        <OwnerSetup />
      </div>
    );
  const [owned, published] = await Promise.all([
    session.client
      .from("houses")
      .select(
        "*, rooms(label, beds(monthly_rent_centavos)), photos(content_hash)",
      )
      .eq("owner_id", session.owner.id)
      .order("created_at", { ascending: false })
      .limit(100),
    getPublicListings(),
  ]);
  if (owned.error) throw new Error("Could not load owner houses");
  const last = owned.data[0];
  const room = last?.rooms[0];
  return (
    <QuickPost
      ownerId={session.owner.id}
      defaults={
        last
          ? {
              price: room?.beds[0]
                ? String(room.beds[0].monthly_rent_centavos / 100)
                : "",
              location: listingLocation(last),
              room: room?.label ?? "",
              rules: last.house_rules,
              amenities: last.amenities,
              inclusions: last.inclusions,
              school: last.school,
              landmark: last.landmark,
              gender: last.gender_policy,
            }
          : undefined
      }
      owned={owned.data.map((house) => ({
        name: house.name,
        city: house.city,
        cityCode: house.city_code ?? undefined,
        price: house.rooms[0]?.beds[0]
          ? house.rooms[0].beds[0].monthly_rent_centavos / 100
          : null,
        hashes: house.photos.flatMap((photo) => photo.content_hash ?? []),
      }))}
      published={published.map(({ name, city, price, location }) => ({
        name,
        city,
        price,
        cityCode: location?.city,
      }))}
    />
  );
}
