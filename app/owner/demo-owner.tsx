"use client";

import Link from "next/link";
import { useDemoRentals, updateDemoVacancy } from "./demo-data";
import { OwnerHeader, OwnerNav } from "./owner-parts";
import { Stats } from "./stats/stats";
import { Tracker } from "./tenants/tracker";
import { VacancyControls } from "./vacancy-controls";

export function DemoOwner({
  page,
  houseId,
  today,
  now,
}: {
  page: "vacancy" | "tenants" | "stats";
  houseId?: string;
  today: string;
  now: number;
}) {
  const data = useDemoRentals(today);
  const houses = houseId
    ? data.houses.filter((house) => house.id === houseId)
    : data.houses;
  const occupied = data.tenants
    .filter((tenant) => !tenant.move_out_on)
    .map((tenant) => tenant.bed_id);
  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader
        title={
          page === "tenants"
            ? "Tenants at rent"
            : page === "stats"
              ? "Owner stats"
              : "Owner dashboard"
        }
        demo
      />
      <p className="demo-banner">
        Demo mode · Fictional ang records. Dito lang sa browser nase-save ang
        edits. Gumamit ng sample data lang.
      </p>
      <OwnerNav />
      {page === "tenants" && <Tracker data={data} demo today={today} />}
      {page === "stats" && (
        <Stats data={data} today={today} demo views={128} contacts={17} />
      )}
      {page === "vacancy" && (
        <div className="grid gap-4">
          {!houses.length && (
            <p className="muted">Hindi makita ang demo house.</p>
          )}
          {houses.map((house) => (
            <section className="panel section-panel" key={house.id}>
              <h2>{house.name}</h2>
              <div className="mt-3 grid gap-3">
                {house.rooms.map((room) => (
                  <article className="owner-subpanel" key={room.id}>
                    <h3>{room.label}</h3>
                    <VacancyControls
                      room={room}
                      occupied={occupied}
                      now={now}
                      action={updateDemoVacancy.bind(null, room.id)}
                    />
                  </article>
                ))}
              </div>
              <Link
                className="text-link mt-3"
                href={`/listings/${house.slug}/`}
                prefetch={false}
              >
                Tingnan ang demo listing
              </Link>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
