"use client";

import Link from "next/link";
import { useState } from "react";
import { OwnerForm, SaveButton } from "../../components/owner-form";
import { VerifiedBadge } from "../../components/listing-parts";
import { demoOwner } from "../../lib/demo-rentals";
import { useDemoInquiryCounts } from "../../lib/demo-metrics";
import { formatDate } from "../../lib/listings";
import type { Database } from "../../src/lib/database.types";
import { setDemoRole, useDemoRole } from "../owner/demo-auth";
import {
  moderateDemoHouse,
  saveDemoPlan,
  useDemoRentals,
} from "../owner/demo-data";
import { HouseForm } from "../owner/house-forms";
import { OwnerHeader } from "../owner/owner-parts";
import { editHouse, moderateHouse, savePlan } from "./actions";

type Tables = Database["public"]["Tables"];
type Owner = Pick<Tables["owners"]["Row"], "id" | "display_name">;
type House = Tables["houses"]["Row"];
type Plan = Tables["owner_plans"]["Row"];
type Counts = Partial<
  Record<Tables["inquiry_events"]["Row"]["event_type"], number>
>;

export function AdminGate({ status }: { status: "signed-out" | "forbidden" }) {
  return (
    <div className="shell inner-page">
      <section className="panel section-panel owner-auth">
        <h1>Admin access</h1>
        <p className="muted mt-2">
          {status === "signed-out"
            ? "Mag-log in gamit ang admin account."
            : "Kailangan ng admin role para buksan ang dashboard."}
        </p>
        <Link
          className="button button-outline mt-3"
          href={
            status === "signed-out" ? "/owner/login/?next=admin" : "/owner/"
          }
        >
          {status === "signed-out" ? "Mag-log in" : "Balik sa owner dashboard"}
        </Link>
      </section>
    </div>
  );
}

export function DemoAdmin({ today }: { today: string }) {
  const role = useDemoRole();
  const { houses, plans } = useDemoRentals(today);
  const { view, messenger, call, sms } = useDemoInquiryCounts();
  const [error, setError] = useState(false);

  function switchRole(next: "admin" | null) {
    try {
      setDemoRole(next);
      setError(false);
    } catch {
      setError(true);
    }
  }

  if (role !== "admin")
    return (
      <div className="shell inner-page">
        <section className="panel section-panel owner-auth">
          <h1>Demo admin access</h1>
          <p className="muted mt-2">
            {role === "owner"
              ? "Kailangan ng admin role. Naka-log in ka bilang demo owner."
              : "Buksan ang fictional admin workspace sa browser na ito."}
          </p>
          <button
            className="button button-primary mt-3"
            onClick={() => switchRole(role === "owner" ? null : "admin")}
          >
            {role === "owner"
              ? "Mag-log out sa owner demo"
              : "Pumasok bilang demo admin"}
          </button>
          {error && (
            <p role="alert" className="form-error mt-2">
              Hindi ma-update ang demo session.
            </p>
          )}
        </section>
      </div>
    );

  return (
    <AdminDashboard
      demo
      houses={houses}
      plans={plans}
      owners={[demoOwner]}
      counts={{
        listing_view: view,
        contact_messenger: messenger,
        contact_call: call,
        contact_sms: sms,
      }}
    >
      <button
        className="button button-outline"
        onClick={() => switchRole(null)}
      >
        Mag-log out sa demo admin
      </button>
      {error && (
        <p role="alert" className="form-error mt-2">
          Hindi ma-update ang demo session.
        </p>
      )}
    </AdminDashboard>
  );
}

export function AdminDashboard({
  houses,
  owners,
  plans,
  counts,
  demo = false,
  children,
}: {
  houses: House[];
  owners: Owner[];
  plans: Plan[];
  counts: Counts;
  demo?: boolean;
  children?: React.ReactNode;
}) {
  const ownerNames = new Map(
    owners.map((owner) => [owner.id, owner.display_name]),
  );
  const plansByOwner = new Map(plans.map((plan) => [plan.owner_id, plan]));
  const metrics = [
    ["Listing views", counts.listing_view ?? 0],
    ["Messenger taps", counts.contact_messenger ?? 0],
    ["Call taps", counts.contact_call ?? 0],
    ["SMS taps", counts.contact_sms ?? 0],
  ] as const;

  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Admin dashboard" demo={demo} />
      {demo && (
        <p className="demo-banner">
          Demo lang · Fictional ang owner, visits, at payment records.
        </p>
      )}
      {children}
      <div className="mt-4 grid gap-4">
        <section className="panel section-panel">
          <h2>Inquiry overview</h2>
          <p className="muted mt-2">
            {demo
              ? "Demo counts sa browser na ito."
              : "All-time counts. Puwedeng kasama ang paulit-ulit na taps."}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {metrics.map(([label, count]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="price">{count}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel section-panel">
          <h2>Owners at plans</h2>
          <p className="muted mt-2">
            ₱399 / buwan. Itala ang huling GCash o cash na natanggap sa labas ng
            Tuluyan.
          </p>
          {!owners.length && (
            <p className="muted mt-3">Wala pang owner profiles.</p>
          )}
          <ul className="mt-3 grid gap-3">
            {owners.map((owner) => (
              <li key={owner.id} className="owner-subpanel">
                <h3>{owner.display_name}</h3>
                <PlanForm
                  owner={owner}
                  plan={plansByOwner.get(owner.id)}
                  demo={demo}
                />
              </li>
            ))}
          </ul>
        </section>
        <section className="panel section-panel">
          <h2>Listings</h2>
          {!houses.length && (
            <p className="muted mt-3">Wala pang listings na mare-review.</p>
          )}
          <ul className="mt-3 grid gap-3">
            {houses.map((house) => (
              <li key={house.id} className="owner-subpanel">
                <h3>{house.name}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="muted">
                    {ownerNames.get(house.owner_id)} · Brgy. {house.barangay} ·{" "}
                    {house.admin_hidden
                      ? "Hidden by admin"
                      : house.is_published
                        ? "Published"
                        : "Draft"}
                  </p>
                  {house.admin_visited_at && <VerifiedBadge demo={demo} />}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!house.admin_visited_at && (
                    <OwnerForm
                      action={(demo ? moderateDemoHouse : moderateHouse).bind(
                        null,
                        house.id,
                        "verify",
                      )}
                      confirm={
                        demo
                          ? "Record a fictional in-person visit?"
                          : "Na-visit mo na ba ang property in person? I-confirm para ipakita ang Verified badge."
                      }
                    >
                      {(pending) => (
                        <SaveButton pending={pending}>
                          I-record ang in-person visit
                        </SaveButton>
                      )}
                    </OwnerForm>
                  )}
                  <OwnerForm
                    action={(demo ? moderateDemoHouse : moderateHouse).bind(
                      null,
                      house.id,
                      house.is_published && !house.admin_hidden
                        ? "hide"
                        : "publish",
                    )}
                  >
                    {(pending) => (
                      <SaveButton pending={pending}>
                        {house.is_published && !house.admin_hidden
                          ? "I-hide ang listing"
                          : "I-publish ang listing"}
                      </SaveButton>
                    )}
                  </OwnerForm>
                </div>
                <details>
                  <summary>Concierge edit</summary>
                  <HouseForm
                    house={house}
                    demo={demo}
                    admin
                    action={demo ? undefined : editHouse.bind(null, house.id)}
                  />
                </details>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function PlanForm({
  owner,
  plan,
  demo,
}: {
  owner: Owner;
  plan?: Plan;
  demo: boolean;
}) {
  const [tier, setTier] = useState(plan?.plan ?? "free");
  return (
    <OwnerForm action={(demo ? saveDemoPlan : savePlan).bind(null, owner.id)}>
      {(pending) => (
        <>
          {plan?.paid_until && (
            <p className="muted">Paid until {formatDate(plan.paid_until)}</p>
          )}
          <div className="owner-fields">
            <label>
              Plan
              <select
                name="plan"
                value={tier}
                onChange={(event) =>
                  setTier(event.target.value as Plan["plan"])
                }
              >
                <option value="free">Free</option>
                <option value="monthly">Monthly · ₱399</option>
              </select>
            </label>
            <label>
              Paid until
              <input
                name="paid_until"
                type="date"
                disabled={tier === "free"}
                defaultValue={plan?.paid_until ?? ""}
              />
            </label>
            <label>
              Last payment received
              <input
                name="received_on"
                type="date"
                defaultValue={plan?.received_on ?? ""}
              />
            </label>
            <label>
              Payment method
              <select
                name="received_via"
                defaultValue={plan?.received_via ?? ""}
              >
                <option value="">Walang record</option>
                <option value="gcash">GCash</option>
                <option value="cash">Cash</option>
              </select>
            </label>
          </div>
          <SaveButton pending={pending}>I-save ang plan</SaveButton>
        </>
      )}
    </OwnerForm>
  );
}
