"use client";

import Link from "next/link";
import { useState } from "react";
import { useDemoRentals } from "./demo-data";
import { setDemoRole, useDemoRole } from "./demo-auth";
import {
  HouseDelete,
  HouseForm,
  OwnerPhotoList,
  RoomEditor,
  RoomForm,
} from "./house-forms";
import { OwnerHeader, OwnerNav } from "./owner-parts";
import { PhotoUpload } from "./photo-upload";
import { Stats } from "./stats/stats";
import { Tracker } from "./tenants/tracker";
import { useDemoInquiryCounts } from "../../lib/demo-metrics";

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
  const role = useDemoRole();
  const counts = useDemoInquiryCounts();
  const [sessionError, setSessionError] = useState(false);
  const house = data.houses.find((item) => item.id === houseId);
  const occupied = data.tenants
    .filter((tenant) => !tenant.move_out_on)
    .map((tenant) => tenant.bed_id);

  return (
    <div className="shell inner-page owner-page">
      {houseId && (
        <Link href="/owner/" className="back-link">
          ← Balik sa dashboard
        </Link>
      )}
      <OwnerHeader
        title={
          page === "tenants"
            ? "Tenants at rent"
            : page === "stats"
              ? "Owner stats"
              : (house?.name ?? "Owner dashboard")
        }
        demo
      />
      <p className="demo-banner">
        Demo mode · Fictional ang records. Dito lang sa browser nase-save ang
        edits. Gumamit ng sample data lang.
      </p>
      <div className="mb-4 flex flex-wrap gap-2">
        {role === "owner" ? (
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              try {
                setDemoRole(null);
              } catch {
                setSessionError(true);
              }
            }}
          >
            Mag-log out sa demo
          </button>
        ) : (
          <>
            <Link className="button button-outline" href="/owner/login/">
              Demo owner login
            </Link>
            <Link
              className="button button-outline"
              href="/owner/login/?mode=signup"
            >
              Demo owner signup
            </Link>
          </>
        )}
        <Link className="button button-outline" href="/admin/">
          Demo admin
        </Link>
      </div>
      {sessionError && (
        <p role="alert" className="form-error">
          Hindi ma-update ang demo session.
        </p>
      )}
      <OwnerNav />
      {page === "tenants" && <Tracker data={data} demo today={today} />}
      {page === "stats" && (
        <Stats
          data={data}
          today={today}
          demo
          views={counts.view}
          contacts={counts.messenger + counts.call + counts.sms}
        />
      )}
      {page === "vacancy" &&
        (houseId ? (
          house ? (
            <div className="owner-dashboard-grid">
              <div className="grid min-w-0 content-start gap-5">
                <section className="panel section-panel">
                  <h2 className="mb-3">House details</h2>
                  {house.is_published && !house.admin_hidden && (
                    <Link
                      href={`/listings/${house.slug}/`}
                      className="text-link mb-3"
                    >
                      Tingnan ang demo listing
                    </Link>
                  )}
                  <HouseForm house={house} demo />
                  <div className="mt-5">
                    <HouseDelete id={house.id} demo />
                  </div>
                </section>
                <section className="panel section-panel">
                  <h2>Photos</h2>
                  <OwnerPhotoList
                    houseId={house.id}
                    photos={house.photos}
                    signedUrls={{}}
                    demo
                  />
                  <PhotoUpload
                    houseId={house.id}
                    ownerId={house.owner_id}
                    demo
                  />
                </section>
              </div>
              <section className="panel section-panel">
                <h2>Rooms at beds</h2>
                <div className="grid gap-3 mt-3">
                  {house.rooms.map((room) => (
                    <RoomEditor
                      key={room.id}
                      houseId={house.id}
                      room={room}
                      beds={room.beds}
                      occupied={occupied}
                      now={now}
                      demo
                    />
                  ))}
                  <details
                    className="owner-subpanel"
                    open={!house.rooms.length}
                  >
                    <summary>Magdagdag ng room</summary>
                    <RoomForm houseId={house.id} demo />
                  </details>
                </div>
              </section>
            </div>
          ) : (
            <p className="panel section-panel" role="status">
              Hindi makita ang demo house.
            </p>
          )
        ) : (
          <div className="owner-dashboard-grid">
            <section className="panel section-panel">
              <h2>Mga house ko</h2>
              {!data.houses.length && (
                <p className="muted mt-3">Wala ka pang house.</p>
              )}
              <ul className="owner-house-list">
                {data.houses.map((item) => (
                  <li key={item.id}>
                    <h3>{item.name}</h3>
                    <p className="muted text-sm">
                      Brgy. {item.barangay}, {item.city} ·{" "}
                      {item.admin_hidden
                        ? "Naka-hide ng admin"
                        : item.is_published
                          ? "Published"
                          : "Draft"}
                    </p>
                    <Link
                      className="button button-outline mt-2"
                      href={`/owner/houses/${item.id}/`}
                    >
                      I-manage
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel section-panel">
              <h2 className="mb-3">Magdagdag ng house</h2>
              <HouseForm demo />
            </section>
          </div>
        ))}
    </div>
  );
}
