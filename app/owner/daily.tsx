"use client";

import Link from "next/link";
import { useState } from "react";
import { changeBooking } from "../bookings/actions";
import { BookingButton } from "../../components/booking-workspace";
import { useLanguage } from "../../components/language";
import { OwnerForm, SaveButton } from "../../components/owner-form";
import { BedDouble, CalendarDays, Wallet } from "../../components/solar-icons";
import { activeTenant, formatCentavos, rentSummary } from "../../lib/rent";
import type { Booking } from "../../src/lib/database.types";
import type { RentalData } from "../../src/lib/rent-owner";
import { setRoomVacancy } from "./actions";
import { updateDemoRental, updateDemoVacancy } from "./demo-data";
import { updateRental } from "./tenants/actions";
import { VacancyControls } from "./vacancy-controls";

export function OwnerDaily({
  data,
  today,
  now,
  pending,
  reserved,
  bookingAction = changeBooking,
  demo = false,
}: {
  data: RentalData;
  today: string;
  now: number;
  pending: Booking[];
  reserved: string[];
  bookingAction?: typeof changeBooking;
  demo?: boolean;
}) {
  const { t } = useLanguage();
  const [receiptName, setReceiptName] = useState<string>();
  const rooms = data.houses.flatMap((house) =>
    house.rooms.map((room) => ({ house, room })),
  );
  const occupied = data.tenants
    .filter((tenant) => activeTenant(tenant, today))
    .map((tenant) => tenant.bed_id);
  const unavailable = [...new Set([...occupied, ...reserved])];
  const { dues, month } = rentSummary(data.tenants, data.payments, today);
  const dueNow = dues.filter(({ due, balance }) => due <= today && balance > 0);
  return (
    <>
      <div className="owner-quick">
        <Link className="button button-primary" href="/owner/post/">
          {t("Mag-post ng bedspace", "Post a bedspace")}
        </Link>
        <Link
          className="button button-outline"
          href="/owner/tenants/#add-tenant"
        >
          {t("Magdagdag ng tenant", "Add a tenant")}
        </Link>
      </div>
      <dl className="owner-metrics">
        <div className="panel">
          <dt>{t("Mga listing", "Listings")}</dt>
          <dd>{data.houses.length}</dd>
        </div>
        <div className="panel">
          <dt>{t("Pending na booking", "Pending bookings")}</dt>
          <dd>{pending.length}</dd>
        </div>
        <div className="panel">
          <dt>{t("Aktibong tenant", "Active tenants")}</dt>
          <dd>{occupied.length}</dd>
        </div>
        <div className="panel">
          <dt>{t("Rent na dapat bayaran", "Rent due")}</dt>
          <dd>
            {formatCentavos(
              dueNow.reduce((total, { balance }) => total + balance, 0),
            )}
          </dd>
        </div>
      </dl>
      <div className="owner-daily">
        <section className="panel section-panel">
          <h2 className="flex items-center gap-2">
            <BedDouble />
            {t("Mga bakante", "Vacancies")}
          </h2>
          {!rooms.length && (
            <Link className="button button-outline mt-2" href="/owner/post/">
              {t("Mag-post ng bedspace", "Post a bedspace")}
            </Link>
          )}
          {rooms.slice(0, 3).map(({ house, room }) => (
            <div key={room.id} className="daily-row">
              <h3>
                {house.name} · {room.label}
              </h3>
              <VacancyControls
                room={room}
                occupied={unavailable}
                reserved={reserved}
                now={now}
                action={
                  demo
                    ? updateDemoVacancy.bind(null, room.id)
                    : setRoomVacancy.bind(null, house.id, room.id)
                }
              />
            </div>
          ))}
          {rooms.length > 3 && (
            <a className="text-link" href="#owner-properties">
              {t("Tingnan lahat ng house", "View all houses")}
            </a>
          )}
        </section>
        <section className="panel section-panel">
          <h2 className="flex items-center gap-2">
            <CalendarDays />
            {t("Mga booking request")}
          </h2>
          {!pending.length && (
            <p className="muted mt-2">
              {t("Walang pending na request.", "No pending requests.")}
            </p>
          )}
          {pending.slice(0, 3).map((booking) => (
            <div className="daily-row" key={booking.id}>
              <h3>{booking.applicant_name}</h3>
              <p className="muted">
                {booking.house_name} · {booking.room_name} · {booking.move_in}
              </p>
              <div className="flex gap-2 flex-wrap mt-1">
                <BookingButton
                  action={bookingAction.bind(null, booking.id, "approve")}
                  label={t("I-approve", "Approve")}
                  primary
                />
                <BookingButton
                  action={bookingAction.bind(null, booking.id, "decline")}
                  label={t("Tanggihan", "Decline")}
                />
              </div>
            </div>
          ))}
          <Link className="text-link" href="/owner/bookings/">
            {t("Buksan ang inbox", "Open booking inbox")}
          </Link>
        </section>
        <section className="panel section-panel">
          <h2 className="flex items-center gap-2">
            <Wallet />
            {t("Due na rent", "Rent due")}
          </h2>
          {!dueNow.length && (
            <p className="muted mt-2">
              {t("Walang rent na due ngayon.", "No rent is due today.")}
            </p>
          )}
          {dueNow.slice(0, 3).map(({ tenant, balance, status }) => (
            <div className="daily-row" key={tenant.id}>
              <h3>{tenant.display_name}</h3>
              <p className="muted">
                {formatCentavos(balance)} · {t(status)}
              </p>
              <OwnerForm
                action={async (state, form) => {
                  const update = demo ? updateDemoRental : updateRental;
                  const result = await update("pay", tenant.id, state, form);
                  if (result.notice && !result.error)
                    setReceiptName(tenant.display_name);
                  return result;
                }}
              >
                {(pending) => (
                  <>
                    <input
                      type="hidden"
                      name="rent_month"
                      value={month.slice(0, 7)}
                    />
                    <input type="hidden" name="received_on" value={today} />
                    <input type="hidden" name="method" value="other" />
                    <SaveButton pending={pending}>
                      {t(
                        "I-record na bayad ngayon",
                        "Record payment received today",
                      )}
                    </SaveButton>
                  </>
                )}
              </OwnerForm>
            </div>
          ))}
          {receiptName && (
            <p className="pill vacancy mt-2" role="status">
              {t(
                `Na-record ang bayad ni ${receiptName}.`,
                `Payment recorded for ${receiptName}.`,
              )}
            </p>
          )}
          <Link className="text-link" href="/owner/tenants/#rent-tracker">
            {t("Buksan ang rent tracker", "Open rent tracker")}
          </Link>
        </section>
      </div>
    </>
  );
}
