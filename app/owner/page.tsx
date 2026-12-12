import type { Metadata } from "next";
import Link from "next/link";
import { getOwnerSession } from "../../src/lib/owner";
import { HouseForm, OwnerSetup } from "./house-forms";
import { BackendMissing, OwnerHeader } from "./owner-parts";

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
  if (!session) return <BackendMissing />;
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
    .select("id, name, slug, barangay, city, is_published")
    .eq("owner_id", owner.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load owner houses");

  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Owner dashboard" />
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
            {houses.map((house) => (
              <li key={house.id}>
                <h3>{house.name}</h3>
                <p className="muted text-sm">
                  Brgy. {house.barangay}, {house.city} ·{" "}
                  {house.is_published ? "Published" : "Draft"}
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Link
                    className="button button-primary"
                    href={`/owner/houses/${house.id}/`}
                  >
                    I-manage
                  </Link>
                  {house.is_published && (
                    <Link
                      className="button button-outline"
                      href={`/listings/${house.slug}/`}
                    >
                      Tingnan ang listing
                    </Link>
                  )}
                </div>
              </li>
            ))}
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
