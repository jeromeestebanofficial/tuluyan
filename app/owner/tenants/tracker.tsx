"use client";

import { Copy } from "../../../components/language";
import {
  OwnerForm,
  SaveButton,
  type FormState,
} from "../../../components/owner-form";
import { formatDate } from "../../../lib/listings";
import {
  activeTenant,
  formatCentavos,
  paymentMethods,
  rentSummary,
  type RentTenant,
} from "../../../lib/rent";
import type { RentalData } from "../../../src/lib/rent-owner";
import { updateDemoRental } from "../demo-data";
import { updateRental } from "./actions";
import { Reminder } from "./reminder";

type RentalAction = (
  operation: "save" | "move-out" | "delete" | "pay",
  id: string | null,
  state: FormState,
  form: FormData,
) => Promise<FormState>;

type BedOption = { id: string; label: string };

function TenantForm({
  action,
  tenant,
  beds,
  today,
}: {
  action: RentalAction;
  tenant?: RentTenant;
  beds: BedOption[];
  today: string;
}) {
  return (
    <OwnerForm
      action={action.bind(null, "save", tenant?.id ?? null)}
      resetOnSuccess={!tenant}
    >
      {(pending) => (
        <>
          <div className="owner-fields">
            <label>
              <Copy text={"Pangalan ng tenant"} />
              <input
                name="display_name"
                defaultValue={tenant?.display_name}
                required
                maxLength={100}
              />
            </label>
            <label>
              <Copy text={"House / room / bed"} />
              <select
                name="bed_id"
                required
                defaultValue={tenant?.bed_id ?? ""}
              >
                <option value="" disabled>
                  <Copy text={"Pumili ng bed"} />
                </option>
                {beds.map((bed) => (
                  <option value={bed.id} key={bed.id}>
                    {bed.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <Copy text={"Move-in date"} />
              <input
                name="move_in_on"
                type="date"
                max={tenant?.move_out_on ?? today}
                defaultValue={tenant?.move_in_on ?? today}
                required
              />
            </label>
            <label>
              Monthly rent (₱)
              <input
                name="rent"
                type="number"
                inputMode="decimal"
                min="0"
                max="21474836.47"
                step="0.01"
                defaultValue={
                  tenant ? tenant.monthly_rent_centavos / 100 : undefined
                }
                required
              />
            </label>
            <label>
              <Copy text={"Due day bawat buwan"} />
              <input
                name="due_day"
                type="number"
                min="1"
                max="31"
                defaultValue={tenant?.due_day ?? 5}
                required
              />
            </label>
            <label>
              <Copy text={"Private phone (+63…)"} />
              <input
                name="phone"
                type="tel"
                defaultValue={tenant?.phone ?? ""}
                maxLength={24}
              />
            </label>
            <label>
              <Copy text={"Private Messenger username"} />
              <input
                name="messenger_handle"
                defaultValue={tenant?.messenger_handle ?? ""}
                maxLength={100}
              />
            </label>
          </div>
          <label>
            <Copy text={"Deposit at advance notes"} />
            <textarea
              name="deposit_advance_notes"
              maxLength={2000}
              rows={3}
              defaultValue={tenant?.deposit_advance_notes}
            />
          </label>
          <SaveButton pending={pending}>
            {tenant ? (
              <Copy text={"I-save ang tenant"} />
            ) : (
              <Copy text={"Magdagdag ng tenant"} />
            )}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}

export function Tracker({
  data,
  today,
  demo = false,
}: {
  data: RentalData;
  today: string;
  demo?: boolean;
}) {
  const action = demo ? updateDemoRental : updateRental;
  const { tenants, payments, houses } = data;
  const summary = rentSummary(tenants, payments, today);
  const month = summary.month.slice(0, 7);
  const occupied = new Set(
    tenants
      .filter((tenant) => !tenant.move_out_on || tenant.move_out_on > today)
      .map((tenant) => tenant.bed_id),
  );
  const beds = houses
    .flatMap((house) =>
      house.rooms.flatMap((room) =>
        room.beds.map((bed) => ({
          id: bed.id,
          label: `${house.name} / ${room.label} / ${bed.label}`,
        })),
      ),
    )
    .sort((a, b) => a.label.localeCompare(b.label));
  const free = beds.filter((bed) => !occupied.has(bed.id));
  const outstanding = summary.dues.filter(({ balance }) => balance > 0);
  const tenantsByName = [...tenants].sort(
    (a, b) =>
      Number(Boolean(a.move_out_on)) - Number(Boolean(b.move_out_on)) ||
      a.display_name.localeCompare(b.display_name),
  );

  return (
    <div className="owner-dashboard-grid">
      <div className="grid min-w-0 content-start gap-5">
        <section className="panel section-panel" id="rent-tracker">
          <h2>
            <Copy text={"Rent ngayong buwan ·"} /> {month}
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <dt>
                <Copy text={"Collected"} />
              </dt>
              <dd className="price">{formatCentavos(summary.collected)}</dd>
            </div>
            <div>
              <dt>
                <Copy text={"Expected"} />
              </dt>
              <dd className="price">{formatCentavos(summary.expected)}</dd>
            </div>
          </dl>
          <p className="muted mt-3 text-sm">
            <Copy
              text={
                "Collected ayon sa petsa ng bayad. Expected ang buong monthly rent ng tenants na sakop ng buwan."
              }
            />
          </p>
          <h3 className="mt-4">
            <Copy text={"Due at overdue"} />
          </h3>
          {!outstanding.length && (
            <p className="muted mt-2">
              <Copy text={"Walang outstanding rent ngayong buwan."} />
            </p>
          )}
          <ul className="owner-house-list">
            {outstanding.map(({ tenant, due, balance, status }) => (
              <li key={tenant.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <a className="text-link" href={`#tenant-${tenant.id}`}>
                    {tenant.display_name}
                  </a>
                  <span
                    className={`pill ${status === "Upcoming" ? "neutral" : "due"}`}
                  >
                    {status}
                  </span>
                </div>
                <p className="mt-1">
                  {formatCentavos(balance)} · {formatDate(due)}
                </p>
                <Reminder
                  tenant={tenant}
                  balance={balance}
                  due={due}
                  demo={demo}
                />
              </li>
            ))}
          </ul>
        </section>
        <section className="panel section-panel" id="add-tenant">
          <h2>
            <Copy text={"Magdagdag ng tenant"} />
          </h2>
          {free.length ? (
            <TenantForm action={action} beds={free} today={today} />
          ) : (
            <p className="muted mt-2">
              <Copy
                text={
                  "Walang bed na puwedeng i-assign. Magdagdag ng bed o i-record ang move-out ng tenant."
                }
              />
            </p>
          )}
        </section>
      </div>
      <section className="panel section-panel" id="tenant-records">
        <h2>
          <Copy text={"Tenants at payment history"} />
        </h2>
        {!tenants.length && (
          <p className="muted mt-2">
            <Copy text={"Wala pang tenant records."} />
          </p>
        )}
        <div className="mt-3 grid gap-3">
          {tenantsByName.map((tenant) => {
            const history = payments
              .filter(
                (item) => item.tenant_id === tenant.id && item.received_on,
              )
              .sort(
                (a, b) =>
                  b.rent_month.localeCompare(a.rent_month) ||
                  b.received_on!.localeCompare(a.received_on!),
              );
            const allowed = beds.filter(
              (bed) =>
                bed.id === tenant.bed_id ||
                (!tenant.move_out_on && !occupied.has(bed.id)),
            );
            const currentBed = beds.find((bed) => bed.id === tenant.bed_id);
            return (
              <article
                className="owner-subpanel"
                id={`tenant-${tenant.id}`}
                key={tenant.id}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3>{tenant.display_name}</h3>
                  <span
                    className={`pill ${activeTenant(tenant, today) ? "vacancy" : "neutral"}`}
                  >
                    {tenant.move_out_on ? (
                      `Move-out · ${formatDate(tenant.move_out_on)}`
                    ) : (
                      <Copy text={"Active"} />
                    )}
                  </span>
                </div>
                <p className="muted text-sm">
                  {currentBed?.label} ·{" "}
                  {formatCentavos(tenant.monthly_rent_centavos)}
                  <Copy text={"/buwan · Due day"} /> {tenant.due_day}
                </p>
                <details>
                  <summary>
                    <Copy text={"Edit tenant"} />
                  </summary>
                  <TenantForm
                    action={action}
                    tenant={tenant}
                    beds={allowed}
                    today={today}
                  />
                </details>
                <details>
                  <summary>
                    <Copy text={"Mark paid"} />
                  </summary>
                  <OwnerForm action={action.bind(null, "pay", tenant.id)}>
                    {(pending) => (
                      <>
                        <div className="owner-fields">
                          <label>
                            <Copy text={"Rent month"} />{" "}
                            <input
                              name="rent_month"
                              type="month"
                              min={tenant.move_in_on.slice(0, 7)}
                              max={tenant.move_out_on?.slice(0, 7) ?? month}
                              defaultValue={
                                tenant.move_out_on?.slice(0, 7) ?? month
                              }
                              required
                            />
                          </label>
                          <label>
                            <Copy text={"Petsa ng bayad"} />{" "}
                            <input
                              name="received_on"
                              type="date"
                              max={today}
                              defaultValue={today}
                              required
                            />
                          </label>
                          <label>
                            <Copy text={"Paraan ng bayad"} />
                            <select name="method">
                              {Object.entries(paymentMethods).map(
                                ([key, label]) => (
                                  <option value={key} key={key}>
                                    {label}
                                  </option>
                                ),
                              )}
                            </select>
                          </label>
                        </div>
                        <label>
                          <Copy text={"Reference note"} />{" "}
                          <input name="reference_note" maxLength={500} />
                        </label>
                        <SaveButton pending={pending}>
                          <Copy text={"I-record ang bayad"} />
                        </SaveButton>
                      </>
                    )}
                  </OwnerForm>
                </details>
                <details>
                  <summary>
                    <Copy text={"Payment history ("} />
                    {history.length})
                  </summary>
                  {history.length === 0 ? (
                    <p className="muted text-sm">
                      <Copy text={"Wala pang na-record na bayad."} />
                    </p>
                  ) : (
                    <ul className="owner-house-list">
                      {history.map((payment, index) => (
                        <li key={`${payment.rent_month}-${index}`}>
                          <strong>
                            {payment.rent_month.slice(0, 7)} ·{" "}
                            {formatCentavos(payment.amount_centavos)}
                          </strong>
                          <p className="muted text-sm">
                            {formatDate(payment.received_on!)} ·{" "}
                            {payment.method ? (
                              paymentMethods[payment.method]
                            ) : (
                              <Copy text={"Paraan hindi nakalagay"} />
                            )}
                          </p>
                          {payment.reference_note && (
                            <p className="break-words text-sm">
                              {payment.reference_note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
                {!tenant.move_out_on && (
                  <details>
                    <summary>
                      <Copy text={"Record move-out"} />
                    </summary>
                    <OwnerForm
                      action={action.bind(null, "move-out", tenant.id)}
                      confirm="I-record ang move-out at gawing available ang bed?"
                    >
                      {(pending) => (
                        <>
                          <label>
                            <Copy text={"Move-out date"} />{" "}
                            <input
                              name="move_out_on"
                              type="date"
                              min={tenant.move_in_on}
                              max={today}
                              defaultValue={today}
                              required
                            />
                          </label>
                          <SaveButton pending={pending}>
                            <Copy text={"I-record ang move-out"} />
                          </SaveButton>
                        </>
                      )}
                    </OwnerForm>
                  </details>
                )}
                {!payments.some(
                  (payment) => payment.tenant_id === tenant.id,
                ) && (
                  <OwnerForm
                    action={action.bind(null, "delete", tenant.id)}
                    confirm="Burahin ang tenant record?"
                  >
                    {(pending) => (
                      <button
                        type="submit"
                        className="button button-outline"
                        disabled={pending}
                      >
                        <Copy text={"Burahin ang tenant"} />
                      </button>
                    )}
                  </OwnerForm>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
