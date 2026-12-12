import { Copy } from "../../components/language";
import type { Metadata } from "next";
import Link from "next/link";
import { getOwnerSession } from "../../src/lib/owner";
import { OwnerSetup } from "./house-forms";
import { OwnerHeader } from "./owner-parts";
import { Confirmation, VacancyText } from "../../components/listing-parts";
import { listingTimestamp } from "../../src/lib/public-listings";
import { manilaDate } from "../../lib/rent";
import { summarizeVacancy } from "../../lib/vacancy";
import { loadRentals } from "../../src/lib/rent-owner";
import { loadBookingWorkspace } from "../../src/lib/bookings";
import { OwnerDaily } from "./daily";
import { DemoOwner } from "./demo-owner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner dashboard",
  robots: { index: false },
};

export default async function OwnerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ cleanup?: string }>;
}) {
  const session = await getOwnerSession();
  const now = listingTimestamp();
  if (!session)
    return <DemoOwner page="vacancy" today={manilaDate()} now={now} />;
  if (!session.owner)
    return (
      <div className="shell inner-page">
        <OwnerHeader title="Owner dashboard" />
        <div id="owner-properties">
          <OwnerSetup />
        </div>
      </div>
    );

  const { client, owner } = session;
  const { data: houses, error } = await client
    .from("houses")
    .select(
      "id, name, slug, barangay, city, is_published, admin_hidden, rooms(label, is_open, vacancy_confirmed_at, beds(is_available, monthly_rent_centavos))",
    )
    .eq("owner_id", owner.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load owner houses");

  const [rentals, booking] = await Promise.all([
    loadRentals({ client, ownerId: owner.id }),
    loadBookingWorkspace(client, { owner: owner.id }),
  ]);
  const reserved = booking.allocations
    .filter((allocation) =>
      booking.bookings.some(
        (item) =>
          item.id === allocation.booking_id && item.ends_on > booking.today,
      ),
    )
    .map((allocation) => allocation.bed_id);

  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Owner dashboard" />
      <OwnerDaily
        data={rentals}
        today={booking.today}
        now={now}
        reserved={reserved}
        pending={booking.bookings.filter((item) => item.status === "pending")}
      />
      {(await searchParams).cleanup === "failed" && (
        <p role="alert" className="form-error">
          <Copy
            text={
              "Nabura ang house. May photo file na hindi nabura sa Storage."
            }
          />
        </p>
      )}
      <div className="owner-dashboard-grid" id="owner-properties">
        <section className="panel section-panel">
          <h2>
            <Copy text={"Mga house ko"} />
          </h2>
          {!houses.length && (
            <p className="muted mt-3">
              <Copy
                text={
                  "Wala ka pang house. Gumawa ng listing para makapagsimula."
                }
              />
            </p>
          )}
          <ul className="owner-house-list">
            {houses.map((house) => {
              const vacancy = summarizeVacancy(house.rooms);
              return (
                <li key={house.id}>
                  <h3>{house.name}</h3>
                  <p className="muted text-sm">
                    Brgy. {house.barangay}, {house.city} ·{" "}
                    {house.admin_hidden ? (
                      <Copy text={"Naka-hide ng admin"} />
                    ) : house.is_published ? (
                      <Copy text={"Published"} />
                    ) : (
                      "Draft"
                    )}
                  </p>
                  <p className="mt-2 text-sm">
                    <VacancyText count={vacancy.beds} />
                  </p>
                  <ul className="muted text-sm">
                    {house.rooms.map((room) => (
                      <li
                        key={room.label}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <span>{room.label} ·</span>
                        <Confirmation
                          confirmed={room.vacancy_confirmed_at}
                          now={now}
                        />
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Link
                      className="button button-primary"
                      href={`/owner/houses/${house.id}/`}
                    >
                      <Copy text={"I-manage"} />
                    </Link>
                    {house.is_published && !house.admin_hidden && (
                      <Link
                        className="button button-outline"
                        href={`/listings/${house.slug}/`}
                      >
                        <Copy text={"Tingnan ang listing"} />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="panel section-panel">
          <h2 className="mb-3">
            <Copy text={"Magdagdag ng house"} />
          </h2>
          <Link className="button button-primary" href="/owner/post/">
            <Copy text="Mag-post ng bedspace" />
          </Link>
        </section>
      </div>
    </div>
  );
}
