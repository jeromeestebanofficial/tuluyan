"use client";

import Link from "next/link";
import { OwnerDaily } from "../app/owner/daily";
import {
  demoApplicant,
  demoRole,
  useDemoApplicant,
  useDemoRole,
} from "../app/owner/demo-auth";
import { useDemoRentals } from "../app/owner/demo-records";
import {
  addDays,
  addMonths,
  bookableBeds,
  bookingFields,
  bookingPhone,
  notificationTitles,
  type BookingEvent,
  type CalendarRow,
} from "../lib/booking";
import { demoOwner, type DemoData } from "../lib/demo-rentals";
import {
  current,
  owner,
  parse,
  store,
  useDemoReservedIds,
  type DemoBooking,
  type DemoBookingsData,
} from "../lib/demo-booking-store";
import {
  BookingButton,
  BookingContactEditor,
  BookingWorkspace,
} from "./booking-workspace";
import { useLanguage } from "./language";
import type { FormState } from "./owner-form";
import { ReservationForm } from "./reservation-form";

function save(
  data: DemoBookingsData,
  notice = "Na-update ang booking.",
): FormState {
  try {
    store.write(JSON.stringify(data));
    return { notice };
  } catch {
    return {
      error:
        "Hindi ma-save sa browser ang demo records. Bawasan ang photos o i-check ang browser storage.",
    };
  }
}
function notify(data: DemoBookingsData, user: string, kind: BookingEvent) {
  data.notices.unshift({ id: crypto.randomUUID(), user, kind });
}
function expire(data: DemoBookingsData) {
  for (const booking of data.bookings) {
    if (
      booking.status === "pending" &&
      Date.parse(booking.expires_at) <= Date.now()
    ) {
      booking.status = "declined";
      booking.expired = true;
      notify(data, booking.requester_id, "expired");
      notify(data, owner, "expired");
    }
  }
}

export function demoCalendar(
  rentals: DemoData,
  houseId: string,
  bookings: DemoBooking[],
  today: string,
): CalendarRow[] {
  const house = rentals.houses.find(
    (house) =>
      house.id === houseId && house.is_published && !house.admin_hidden,
  );
  return (
    house?.rooms
      .filter((room) => room.is_open && room.is_published)
      .flatMap((room) =>
        room.beds
          .filter((bed) => bed.is_published)
          .flatMap((bed) => {
            const tenants = rentals.tenants.filter(
              (tenant) => tenant.bed_id === bed.id,
            );
            const base = {
              room_id: room.id,
              room_name: room.label,
              bed_id: bed.id,
              bed_name: bed.label,
              bed_open:
                bed.is_available ||
                tenants.some(
                  (tenant) => tenant.move_out_on && tenant.move_out_on > today,
                ),
            };
            const ranges: CalendarRow[] = [
              ...tenants.map((tenant) => ({
                ...base,
                stay_start: tenant.move_in_on,
                stay_end: tenant.move_out_on,
                state: "occupied" as const,
              })),
              ...bookings
                .filter(
                  (booking) =>
                    ["approved", "completed"].includes(booking.status) &&
                    booking.holds.includes(bed.id),
                )
                .map((booking) => ({
                  ...base,
                  stay_start: booking.move_in,
                  stay_end: booking.ends_on,
                  state: "reserved" as const,
                })),
            ];
            return ranges.length
              ? ranges
              : [{ ...base, stay_start: null, stay_end: null, state: null }];
          }),
      ) ?? []
  );
}

export function DemoReservation({
  slug,
  today,
  room,
  bed,
  date,
}: {
  slug: string;
  today: string;
  room?: string;
  bed?: string;
  date?: string;
}) {
  const rentals = useDemoRentals(today);
  const data = parse(store.useValue());
  const applicant = useDemoApplicant();
  const house = rentals.houses.find((item) => item.slug === slug);
  const rows = house
    ? demoCalendar(rentals, house.id, data.bookings, today)
    : [];
  return (
    <>
      <h1 className="mb-3">{house?.name}</h1>
      <ReservationForm
        demo
        slug={slug}
        rows={rows}
        today={today}
        initialRoom={room}
        initialBed={bed}
        initialDate={date}
        signedIn={Boolean(applicant)}
        action={async (_, form) => {
          const requester = demoApplicant();
          const fields = bookingFields(form);
          if (
            !house ||
            !requester ||
            !fields ||
            fields.start_on < today ||
            fields.start_on > addDays(today, 365)
          )
            return { error: "Pakisuri ang booking details at contact number." };
          const roomId = form.get("room");
          const bedId = form.get("bed");
          const choices = rows.filter(
            (row) => row.room_id === roomId && (!bedId || row.bed_id === bedId),
          );
          const first = choices[0];
          const end = addMonths(fields.start_on, fields.months);
          if (
            !first ||
            bookableBeds(choices, fields.start_on, end).length < fields.people
          )
            return {
              error: "May naka-reserve o occupied na bed sa petsang ito.",
            };
          const next = current();
          expire(next);
          next.bookings.unshift({
            id: crypto.randomUUID(),
            requester_id: requester,
            owner_id: demoOwner.id,
            house_id: house.id,
            room_id: first.room_id,
            requested_bed_id: bedId ? first.bed_id : null,
            house_name: house.name,
            room_name: first.room_name,
            bed_name: bedId ? first.bed_name : null,
            applicant_name: fields.applicant,
            phone: fields.contact_phone,
            applicant_message: fields.note,
            duration_months: fields.months,
            occupants: fields.people,
            move_in: fields.start_on,
            ends_on: end,
            created_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 172800000).toISOString(),
            flagged: false,
            status: "pending",
            expired: false,
            holds: [],
          });
          notify(next, owner, "requested");
          return save(next, "Na-send ang booking request.");
        }}
      />
    </>
  );
}

export function DemoBookings({
  mode,
  today,
}: {
  mode: "tenant" | "owner" | "admin";
  today: string;
}) {
  const role = useDemoRole();
  const applicant = useDemoApplicant();
  const rentals = useDemoRentals(today);
  const data = parse(store.useValue());
  const { t } = useLanguage();
  if (mode === "tenant" && !applicant)
    return (
      <Link className="button button-primary" href="/login/?next=bookings">
        {t("Mag-log in para mag-reserve", "Sign in to reserve")}
      </Link>
    );
  if (mode === "admin" && role !== "admin") return null;
  expire(data);
  const bookings =
    mode === "tenant"
      ? data.bookings.filter((booking) => booking.requester_id === applicant)
      : data.bookings;
  return (
    <>
      <p className="demo-banner">
        {t(
          "Demo lang. Fictional na details lang ang gamitin.",
          "Demo only. Enter fictional details.",
        )}
      </p>
      <BookingWorkspace
        demo
        mode={mode}
        bookings={bookings}
        messages={data.messages}
        contacts={data.contacts}
        areas={rentals.houses}
        today={today}
        action={async (id, operation, _, form) => {
          const next = current();
          return applyDemoBooking(
            next,
            rentals,
            mode,
            today,
            id,
            operation,
            form,
          );
        }}
      />
      {mode === "owner" && role !== "tenant" && (
        <section className="panel section-panel mt-4">
          <h2>{t("Private booking contacts")}</h2>
          {rentals.houses.map((house) => (
            <BookingContactEditor
              key={house.id}
              houseId={house.id}
              name={house.name}
              contact={data.contacts.find(
                (contact) => contact.house_id === house.id,
              )}
              action={async (_, form) => {
                const phoneInput = String(form.get("phone") ?? "").trim();
                const phone = bookingPhone(phoneInput);
                const directions = String(form.get("directions") ?? "").trim();
                if ((phoneInput && !phone) || directions.length > 500)
                  return { error: "Pakisuri ang private contact details." };
                const next = current();
                next.contacts = next.contacts.filter(
                  (contact) => contact.house_id !== house.id,
                );
                next.contacts.push({
                  house_id: house.id,
                  owner_id: demoOwner.id,
                  phone,
                  directions,
                });
                return save(next);
              }}
            />
          ))}
        </section>
      )}
    </>
  );
}

export function DemoNotifications() {
  const data = parse(store.useValue());
  const role = useDemoRole();
  const applicant = useDemoApplicant();
  const { t } = useLanguage();
  if (!role)
    return (
      <section className="panel section-panel grid gap-3">
        <h1>{t("Notifications")}</h1>
        <p className="muted">
          {t(
            "Mag-sign in para makita ang mga mensahe at abiso.",
            "Sign in to see your messages and notifications.",
          )}
        </p>
        <Link
          className="button button-primary w-fit"
          href="/login/?next=notifications"
        >
          {t("Mag-sign in", "Sign in")}
        </Link>
      </section>
    );
  const name = role === "owner" ? owner : applicant;
  const items = data.notices.filter((item) => item.user === name);
  return (
    <section className="grid gap-3">
      <h1>{t("Notifications")}</h1>
      {items.some((item) => !item.read) && (
        <BookingButton
          label={t("Markahang nabasa lahat")}
          action={async () => {
            const next = current();
            next.notices = next.notices.map((item) =>
              item.user === name ? { ...item, read: true } : item,
            );
            return save(next);
          }}
        />
      )}
      {items.length ? (
        <ul className="grid gap-2">
          {items.map((item) => (
            <li className="panel section-panel" key={item.id}>
              {t(notificationTitles[item.kind])}
              {!item.read && ` · ${t("Bago")}`}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("Wala pang notifications.")}</p>
      )}
      <Link
        className="button button-outline w-fit"
        href={role === "owner" ? "/owner/bookings/" : "/bookings/"}
      >
        {role === "owner" ? t("Mga booking request") : t("Mga booking ko")}
      </Link>
    </section>
  );
}

function applyDemoBooking(
  next: DemoBookingsData,
  rentals: DemoData,
  mode: "tenant" | "owner" | "admin",
  today: string,
  id: string,
  operation: string,
  form: FormData,
): FormState {
  const actor = demoApplicant();
  const access = mode === "owner" && demoRole() !== "tenant";
  const admin = mode === "admin" && demoRole() === "admin";
  const booking = next.bookings.find((item) => item.id === id);
  if (!booking || !(access || admin || booking.requester_id === actor))
    return {
      error: "Hindi ma-access ang record. Pakisuri kung naka-log in ka.",
    };
  expire(next);
  if (operation === "flag") {
    booking.flagged = true;
    return save(next);
  }
  if (operation === "clear_flag" && admin) {
    booking.flagged = false;
    return save(next);
  }
  if (operation === "message" && !admin) {
    const body = String(form.get("message")).trim();
    if (!body || body.length > 1000) return { error: "Pakisuri ang mensahe." };
    next.messages.push({
      id: crypto.randomUUID(),
      booking_id: id,
      sender_id: actor,
      from_owner: access,
      body,
      created_at: new Date().toISOString(),
    });
    notify(next, access ? booking.requester_id : owner, "message");
    return save(next);
  }
  if (
    operation === "approve" &&
    access &&
    booking.house_id &&
    booking.status === "pending" &&
    booking.move_in >= today
  ) {
    const choices = demoCalendar(
      rentals,
      booking.house_id,
      next.bookings,
      today,
    ).filter(
      (row) =>
        row.room_id === booking.room_id &&
        (!booking.requested_bed_id || row.bed_id === booking.requested_bed_id),
    );
    const beds = bookableBeds(choices, booking.move_in, booking.ends_on);
    if (beds.length < booking.occupants)
      return { error: "May naka-reserve o occupied na bed sa petsang ito." };
    booking.holds = beds.slice(0, booking.occupants);
    booking.status = "approved";
  } else if (operation === "decline" && access && booking.status === "pending")
    booking.status = "declined";
  else if (
    operation === "cancel" &&
    !admin &&
    ["pending", "approved"].includes(booking.status)
  ) {
    booking.status = "cancelled";
    booking.holds = [];
  } else if (
    operation === "complete" &&
    access &&
    booking.status === "approved" &&
    today >= booking.ends_on
  )
    booking.status = "completed";
  else
    return {
      error: booking.expired
        ? "Nag-expire na ang booking request."
        : "Hindi na-update ang booking.",
    };
  notify(next, access ? booking.requester_id : owner, booking.status);
  return save(next);
}

export function DemoOwnerDaily({
  data,
  today,
  now,
}: {
  data: DemoData;
  today: string;
  now: number;
}) {
  const bookings = parse(store.useValue());
  const reserved = useDemoReservedIds(data);
  const role = useDemoRole();
  const pending =
    role === "tenant"
      ? []
      : bookings.bookings.filter(
          (booking) =>
            booking.status === "pending" &&
            Date.parse(booking.expires_at) > now,
        );
  return (
    <OwnerDaily
      data={data}
      today={today}
      now={now}
      pending={pending}
      reserved={[...reserved]}
      demo
      bookingAction={async (id, operation, _, form) =>
        applyDemoBooking(current(), data, "owner", today, id, operation, form)
      }
    />
  );
}
