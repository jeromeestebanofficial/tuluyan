import type { Metadata } from "next";
import Link from "next/link";
import { getOwnerSession } from "../../src/lib/owner";
import { HouseForm, OwnerSetup } from "./house-forms";
import { OwnerHeader, OwnerNav } from "./owner-parts";
import { Confirmation } from "../../components/listing-parts";
import { listingTimestamp } from "../../src/lib/public-listings";
import { manilaDate } from "../../lib/rent";
import { summarizeVacancy, vacancyLabel } from "../../lib/vacancy";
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
        <OwnerSetup />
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

  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Owner dashboard" />
      <OwnerNav />
      {(await searchParams).cleanup === "failed" && (
        <p role="alert" className="form-error">
          Nabura ang house. May photo file na hindi nabura sa Storage.
        </p>
      )}
      <div className="owner-dashboard-grid">
        <section className="panel section-panel">
          <h2>Mga house ko</h2>
          {!houses.length && (
            <p className="muted mt-3">
              Wala ka pang house. Gumawa ng listing para makapagsimula.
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
                    {house.admin_hidden ? "Naka-hide ng admin" : house.is_published ? "Published" : "Draft"}
                  </p>
                  <p className="mt-2 text-sm">{vacancyLabel(vacancy.beds)}</p>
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
                      I-manage
                    </Link>
                    {house.is_published && !house.admin_hidden && (
                      <Link
                        className="button button-outline"
                        href={`/listings/${house.slug}/`}
                      >
                        Tingnan ang listing
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="panel section-panel">
          <h2 className="mb-3">Magdagdag ng house</h2>
          <HouseForm />
        </section>
      </div>
    </div>
  );
}
