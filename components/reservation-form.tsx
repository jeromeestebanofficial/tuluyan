"use client";

import Link from "next/link";
import { useState } from "react";
import { requestBooking } from "../app/bookings/actions";
import {
  addDays,
  addMonths,
  bookableBeds,
  staysOverlap,
  isBookingDate,
  type CalendarRow,
} from "../lib/booking";
import { formatDate } from "../lib/listings";
import { useLanguage } from "./language";
import { OwnerForm, type OwnerAction } from "./owner-form";
import { CalendarDays } from "./solar-icons";
import { WaitlistButton } from "./waitlist-button";

export function ReservationForm({
  rows,
  today,
  initialRoom,
  initialBed,
  initialDate,
  signedIn,
  action = requestBooking,
  demo = false,
  slug,
}: {
  rows: CalendarRow[];
  slug: string;
  today: string;
  initialRoom?: string;
  initialBed?: string;
  initialDate?: string;
  signedIn: boolean;
  action?: OwnerAction;
  demo?: boolean;
}) {
  const { t } = useLanguage();
  const rooms = new Map(rows.map((row) => [row.room_id, row.room_name]));
  const [room, setRoom] = useState(
    initialRoom && rooms.has(initialRoom)
      ? initialRoom
      : (rooms.keys().next().value ?? ""),
  );
  const [bed, setBed] = useState(initialBed ?? "");
  const latest = addDays(today, 365);
  const [start, setStart] = useState(
    isBookingDate(initialDate) && initialDate >= today && initialDate <= latest
      ? initialDate
      : today,
  );
  const [months, setMonths] = useState(1);
  const [people, setPeople] = useState(1);
  const [sent, setSent] = useState(false);
  const roomRows = rows.filter((row) => row.room_id === room);
  const beds = new Map(roomRows.map((row) => [row.bed_id, row.bed_name]));
  const until =
    isBookingDate(start) && start >= today && start <= latest
      ? addMonths(start, months)
      : "";
  const possible = until ? bookableBeds(roomRows, start, until) : [];
  const roomCapacity = bed ? 1 : beds.size;
  const feasible =
    until && (bed ? possible.includes(bed) : possible.length >= people);

  if (sent)
    return (
      <section className="panel section-panel post-success" role="status">
        <span className="post-check" aria-hidden="true">
          ✓
        </span>
        <h1>{t("Na-send ang booking request.")}</h1>
        <Link className="button button-primary mt-3" href="/bookings/">
          {t("Mga booking ko", "My bookings")}
        </Link>
      </section>
    );

  if (!rooms.size)
    return (
      <section className="panel section-panel">
        <h2>
          {t(
            "Walang room na puwedeng i-reserve.",
            "There are no rooms to reserve.",
          )}
        </h2>
        <div className="grid gap-3 mt-3">
          <WaitlistButton slug={slug} />
          <Link className="button button-outline" href={`/listings/${slug}/`}>
            {t("Balik sa listing", "Back to listing")}
          </Link>
          <Link className="button button-outline" href="/">
            {t("Balik sa search", "Back to search")}
          </Link>
        </div>
      </section>
    );

  return (
    <div className="grid gap-4">
      <section className="panel section-panel">
        <h2 className="flex gap-2 items-center">
          <CalendarDays size={24} />
          {t("Dates at beds", "Dates and beds")}
        </h2>
        <div className="owner-fields mt-3">
          <label>
            {t("Room", "Room")}
            <select
              value={room}
              onChange={(event) => {
                setRoom(event.target.value);
                setBed("");
                setPeople(1);
              }}
            >
              {[...rooms].map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Bed", "Bed")}
            <select
              value={bed}
              onChange={(event) => {
                setBed(event.target.value);
                setPeople(1);
              }}
            >
              <option value="">
                {t(
                  "Kahit aling available bed sa room",
                  "Any available bed in this room",
                )}
              </option>
              {[...beds].map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Move-in date")}
            <input
              type="date"
              min={today}
              max={latest}
              required
              value={start}
              onChange={(event) => setStart(event.target.value)}
            />
          </label>
          <label>
            {t("Bilang ng buwan", "Duration in months")}
            <select
              value={months}
              onChange={(event) => setMonths(Number(event.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Bilang ng titira", "Occupants")}
            <select
              value={people}
              onChange={(event) => setPeople(Number(event.target.value))}
            >
              {Array.from({ length: roomCapacity }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="muted mt-2" role="status">
          {feasible
            ? t(
                `${bed ? 1 : possible.length} bed ang available para sa dates na ito.`,
                `${bed ? 1 : possible.length} bed(s) available for these dates.`,
              )
            : t(
                "Kulang ang available beds para sa dates na ito.",
                "There aren’t enough beds available for these dates.",
              )}
        </p>
      </section>
      <section className="panel section-panel">
        <h2>{t("I-request ang reservation", "Request a reservation")}</h2>
        <p className="muted mt-2">
          {t(
            "Direkta sa owner ang usapan at bayad. Walang deposit o bayad na kinokolekta ng Tuluyan.",
            "Arrange and pay the owner directly. Tuluyan does not take deposits or payments.",
          )}
        </p>
        {!signedIn ? (
          <Link
            className="button button-primary mt-3"
            href={`/login/?${new URLSearchParams({ next: "bookings", listing: slug, room, bed, date: start })}`}
          >
            {t("Mag-log in para mag-reserve", "Sign in to reserve")}
          </Link>
        ) : (
          <OwnerForm
            className="mt-3"
            action={async (state, form) => {
              const result = await action(state, form);
              if (result.notice && !result.error) setSent(true);
              return result;
            }}
          >
            {(pending) => (
              <>
                <input type="hidden" name="room" value={room} />
                <input type="hidden" name="bed" value={bed} />
                <input type="hidden" name="start_on" value={start} />
                <input type="hidden" name="months" value={months} />
                <input type="hidden" name="people" value={people} />
                <label>
                  {t("Pangalan", "Name")}
                  <input
                    name="applicant"
                    autoComplete={demo ? "off" : "name"}
                    required
                    maxLength={100}
                  />
                </label>
                <label>
                  {t("Contact number", "Contact number")}
                  <input
                    name="phone"
                    type="tel"
                    autoComplete={demo ? "off" : "tel"}
                    required
                    maxLength={28}
                  />
                </label>
                <label>
                  {t(
                    "Mensahe sa owner (optional)",
                    "Message to the owner (optional)",
                  )}
                  <textarea name="note" rows={3} maxLength={1000} />
                </label>
                <p className="muted">
                  {t(
                    "Makikita ng owner ang contact number mo sa request. Mag-e-expire ito pagkalipas ng 48 oras.",
                    "The owner sees your number on the request. Pending requests expire after 48 hours.",
                  )}
                </p>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={pending || !feasible}
                >
                  {pending
                    ? t("Sandali…")
                    : t("I-send ang request", "Send request")}
                </button>
              </>
            )}
          </OwnerForm>
        )}
      </section>
      <section className="panel section-panel">
        <h2>{t("Calendar ng availability", "Availability calendar")}</h2>
        <Calendar
          rows={roomRows.filter((row) => !bed || row.bed_id === bed)}
          date={until ? start : today}
          roomMode={!bed}
        />
      </section>
    </div>
  );
}

function Calendar({
  rows,
  date,
  roomMode,
}: {
  rows: CalendarRow[];
  date: string;
  roomMode: boolean;
}) {
  const { t } = useLanguage();
  const days = Array.from({ length: 7 }, (_, index) => addDays(date, index));
  const beds = [...new Set(rows.map((row) => row.bed_id))];
  const stateLabels = {
    available: t("Bakante", "Available"),
    reserved: t("Naka-reserve", "Reserved"),
    occupied: t("May tenant", "Occupied"),
    closed: t("Sarado", "Unavailable"),
  };
  if (roomMode)
    return (
      <ul className="calendar-week mt-3">
        {days.map((day) => {
          const end = addDays(day, 1);
          const available = bookableBeds(rows, day, end).length;
          const reserved = new Set(
            rows
              .filter(
                (row) =>
                  row.state === "reserved" &&
                  row.stay_start &&
                  staysOverlap(day, end, row.stay_start, row.stay_end),
              )
              .map((row) => row.bed_id),
          ).size;
          const occupied = new Set(
            rows
              .filter(
                (row) =>
                  row.state === "occupied" &&
                  row.stay_start &&
                  staysOverlap(day, end, row.stay_start, row.stay_end),
              )
              .map((row) => row.bed_id),
          ).size;
          return (
            <li key={day} data-state={available > 0 ? "available" : "closed"}>
              <time dateTime={day}>{formatDate(day)}</time>
              <span>
                {available} {stateLabels.available}
              </span>
              {reserved > 0 && (
                <span>
                  {reserved} {stateLabels.reserved}
                </span>
              )}
              {occupied > 0 && (
                <span>
                  {occupied} {stateLabels.occupied}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    );
  return (
    <div className="grid gap-2 mt-3">
      {beds.map((bed) => {
        const history = rows.filter((row) => row.bed_id === bed);
        return (
          <div key={bed} className="calendar-bed">
            <h3>{history[0]?.bed_name}</h3>
            <ul className="calendar-week">
              {days.map((day) => {
                const matches = history.filter(
                  (row) =>
                    row.stay_start &&
                    staysOverlap(
                      day,
                      addDays(day, 1),
                      row.stay_start,
                      row.stay_end,
                    ),
                );
                const state = matches.some((row) => row.state === "occupied")
                  ? "occupied"
                  : matches.some((row) => row.state === "reserved")
                    ? "reserved"
                    : history[0]?.bed_open
                      ? "available"
                      : "closed";
                return (
                  <li key={day} data-state={state}>
                    <time dateTime={day}>{formatDate(day)}</time>
                    <span>{stateLabels[state]}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
