import { Copy } from "../../../../components/language";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { listingTimestamp } from "../../../../src/lib/public-listings";
import { manilaDate } from "../../../../lib/rent";
import { DemoOwner } from "../../demo-owner";
import { getOwnerSession } from "../../../../src/lib/owner";
import { PHOTO_BUCKET } from "../../../../src/lib/supabase";
import {
  HouseDelete,
  HouseForm,
  OwnerPhotoList,
  RoomEditor,
  RoomForm,
} from "../../house-forms";
import { OwnerHeader } from "../../owner-parts";
import { PhotoUpload } from "../../photo-upload";

export const metadata: Metadata = {
  title: "Manage house",
  robots: { index: false },
};

export default async function ManageHouse({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getOwnerSession();
  const { id } = await params;
  if (!session)
    return (
      <DemoOwner
        page="vacancy"
        houseId={id}
        today={manilaDate()}
        now={listingTimestamp()}
      />
    );
  if (!session.owner) redirect("/owner/");

  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) notFound();
  const { client, owner } = session;
  const { data: house, error } = await client
    .from("houses")
    .select("*, rooms(*, beds(*)), photos(*)")
    .eq("owner_id", owner.id)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load house");
  if (!house) notFound();

  const { rooms, photos, ...houseFields } = house;
  const today = manilaDate();
  const now = listingTimestamp();
  const bedIds = rooms.flatMap((room) => room.beds.map((bed) => bed.id));
  const { data: assignments, error: assignmentError } = bedIds.length
    ? await client
        .from("tenants")
        .select("bed_id")
        .eq("owner_id", owner.id)
        .in("bed_id", bedIds)
        .or(`move_out_on.is.null,move_out_on.gt.${today}`)
    : { data: [], error: null };
  if (assignmentError) throw new Error("Could not load bed assignments");
  const occupied = assignments.map((item) => item.bed_id);
  const paths = photos.flatMap((photo) => photo.storage_path ?? []);
  const signedUrls: Record<string, string> = {};
  if (paths.length) {
    const { data } = await client.storage
      .from(PHOTO_BUCKET)
      .createSignedUrls(paths, 900);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) signedUrls[item.path] = item.signedUrl;
    }
  }

  return (
    <div className="shell inner-page owner-page">
      <Link href="/owner/" className="back-link">
        <Copy text={"← Balik sa dashboard"} />
      </Link>
      <OwnerHeader title={house.name} />
      <div className="owner-dashboard-grid">
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel section-panel">
            <h2 className="mb-3">
              <Copy text={"House details"} />
            </h2>
            {house.is_published && !house.admin_hidden && (
              <Link
                href={`/listings/${house.slug}/`}
                className="text-link mb-3"
              >
                <Copy text={"Tingnan ang public listing"} />
              </Link>
            )}
            <HouseForm house={houseFields} />
            <div className="mt-5">
              <HouseDelete id={house.id} />
            </div>
          </section>
          <section className="panel section-panel">
            <h2>
              <Copy text={"Photos"} />
            </h2>
            <OwnerPhotoList
              houseId={house.id}
              photos={photos.sort(
                (a, b) =>
                  a.sort_order - b.sort_order ||
                  a.created_at.localeCompare(b.created_at),
              )}
              signedUrls={signedUrls}
            />
            <PhotoUpload houseId={house.id} ownerId={owner.id} />
          </section>
        </div>
        <section className="panel section-panel">
          <h2>
            <Copy text={"Rooms at beds"} />
          </h2>
          <div className="grid gap-3 mt-3">
            {rooms
              .sort((a, b) => a.label.localeCompare(b.label))
              .map(({ beds, ...room }) => (
                <RoomEditor
                  houseId={house.id}
                  now={now}
                  occupied={beds
                    .filter((bed) => occupied.includes(bed.id))
                    .map((bed) => bed.id)}
                  room={room}
                  beds={beds.sort((a, b) => a.label.localeCompare(b.label))}
                  key={room.id}
                />
              ))}
            <details className="owner-subpanel" open={rooms.length === 0}>
              <summary>
                <Copy text={"Magdagdag ng room"} />
              </summary>
              <RoomForm houseId={house.id} />
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
