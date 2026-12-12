"use client";

import { Copy } from "./language";
import Link from "next/link";
import {
  changeBooking,
  addBookedTenant,
  saveBookingContact,
} from "../app/bookings/actions";
import { bookingStatus } from "../lib/booking";
import { formatDate } from "../lib/listings";
import type {
  Booking,
  BookingContact,
  BookingMessage,
} from "../src/lib/database.types";
import { useLanguage } from "./language";
import { MapLinks } from "./listing-map";
import { OwnerForm, SaveButton, type OwnerAction } from "./owner-form";
import { CalendarDays, Phone } from "./solar-icons";

type Area = {
  id: string;
  city: string;
  barangay: string;
  area_lat: number | null;
  area_lng: number | null;
};
export type BookingWorkspaceProps = {
  mode: "tenant" | "owner" | "admin";
  bookings: Booking[];
  messages: BookingMessage[];
  contacts?: BookingContact[];
  areas?: Area[];
  allocations?: { booking_id: string; bed_id: string; label?: string }[];
  today: string;
  demo?: boolean;
  action?: typeof changeBooking;
};

export function BookingWorkspace({
  mode,
  bookings,
  messages,
  contacts = [],
  areas = [],
  allocations = [],
  today,
  demo,
  action = changeBooking,
}: BookingWorkspaceProps) {
  const { t } = useLanguage();
  return (
    <section className="grid gap-3">
      <h2 className="flex items-center gap-2">
        <CalendarDays />
        {mode === "tenant"
          ? t("Mga booking ko", "My bookings")
          : mode === "owner"
            ? t("Mga booking request", "Booking requests")
            : t("Booking overview", "Booking overview")}
      </h2>
      {!bookings.length && (
        <div className="panel section-panel">
          <p>{t("Wala pang booking.", "There are no bookings yet.")}</p>
          {mode === "tenant" && (
            <Link className="button button-primary mt-3" href="/">
              {t("Maghanap ng bedspace", "Find a bedspace")}
            </Link>
          )}
          {mode === "owner" && (
            <Link className="button button-outline mt-3" href="/owner/post/">
              {t("Mag-post ng bedspace", "Post a bedspace")}
            </Link>
          )}
        </div>
      )}
      {bookings.map((booking) => {
        const [fil, en] = bookingStatus[booking.status];
        const contact =
          mode === "tenant" && booking.status === "approved"
            ? contacts.find((item) => item.house_id === booking.house_id)
            : undefined;
        const area =
          mode === "tenant" && booking.status === "approved"
            ? areas.find((item) => item.id === booking.house_id)
            : undefined;
        const thread = messages.filter(
          (message) => message.booking_id === booking.id,
        );
        const send = (operation: string) =>
          action.bind(null, booking.id, operation);
        return (
          <article className="panel section-panel grid gap-3" key={booking.id}>
            <header className="flex flex-wrap justify-between gap-2 items-start">
              <div>
                <h3>{booking.house_name}</h3>
                <p className="muted">
                  {booking.room_name}
                  {booking.bed_name ? (
                    ` · ${booking.bed_name}`
                  ) : (
                    <Copy text={""} />
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="pill neutral">
                  {booking.expired ? t("Nag-expire", "Expired") : t(fil, en)}
                </span>
                {booking.flagged && (
                  <span className="pill neutral">
                    {t("May dispute report", "Dispute flagged")}
                  </span>
                )}
              </div>
            </header>
            <p>
              {formatDate(booking.move_in)} – {formatDate(booking.ends_on)} ·{" "}
              {booking.occupants} {t("titira", "occupant(s)")}
            </p>
            {booking.status === "pending" && (
              <p className="muted">
                {t("Mag-e-expire sa", "Expires on")}{" "}
                {formatDate(booking.expires_at)}
              </p>
            )}
            {mode !== "tenant" && (
              <p className="break-words">
                {booking.applicant_name} ·{" "}
                <a className="text-link" href={`tel:${booking.phone}`}>
                  {booking.phone}
                </a>
              </p>
            )}
            {booking.applicant_message && (
              <p className="break-words whitespace-pre-wrap">
                {booking.applicant_message}
              </p>
            )}
            {mode === "tenant" && booking.status === "approved" && (
              <div className="grid gap-2">
                {contact?.directions && (
                  <>
                    <p className="break-words whitespace-pre-wrap">
                      {contact.directions}
                    </p>
                    <a
                      className="button button-outline w-fit"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.directions)}`}
                    >
                      {t(
                        "Direksyon mula sa owner",
                        "Directions from the owner",
                      )}
                    </a>
                  </>
                )}
                {contact?.phone && (
                  <a
                    className="button button-outline w-fit"
                    href={`tel:${contact.phone}`}
                  >
                    <Phone size={18} />
                    {t("Tawagan ang owner", "Call owner")}
                  </a>
                )}
                {area && (
                  <MapLinks
                    listing={{
                      ...area,
                      point:
                        area.area_lat !== null && area.area_lng !== null
                          ? { lat: area.area_lat, lng: area.area_lng }
                          : undefined,
                    }}
                  />
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {mode === "owner" && booking.status === "pending" && (
                <>
                  <BookingButton
                    action={send("approve")}
                    label={t("I-approve", "Approve")}
                    primary
                  />
                  <BookingButton
                    action={send("decline")}
                    label={t("Tanggihan", "Decline")}
                  />
                </>
              )}
              {mode !== "admin" &&
                (booking.status === "pending" ||
                  booking.status === "approved") && (
                  <BookingButton
                    action={send("cancel")}
                    label={t("I-cancel", "Cancel")}
                    confirm={t(
                      "I-cancel ang booking na ito?",
                      "Cancel this booking?",
                    )}
                  />
                )}
              {mode === "owner" &&
                booking.status === "approved" &&
                today >= booking.ends_on && (
                  <BookingButton
                    action={send("complete")}
                    label={t("Markahang tapos na", "Mark completed")}
                  />
                )}
              {!booking.flagged && (
                <BookingButton
                  action={send("flag")}
                  label={t("I-report ang dispute", "Flag dispute")}
                />
              )}
              {booking.flagged && mode === "admin" && (
                <BookingButton
                  action={send("clear_flag")}
                  label={t("Alisin ang dispute flag", "Clear dispute flag")}
                />
              )}
            </div>
            {thread.length > 0 && (
              <ul className="grid gap-2">
                {thread.map((message) => (
                  <li key={message.id} className="booking-message">
                    <strong>
                      {message.from_owner
                        ? t("Owner", "Owner")
                        : t("Applicant", "Applicant")}
                    </strong>
                    <p className="break-words whitespace-pre-wrap">
                      {message.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {mode !== "admin" && (
              <OwnerForm
                className="booking-message-form"
                action={send("message")}
                resetOnSuccess
              >
                {(pending) => (
                  <>
                    <label>
                      {t("Mensahe", "Message")}
                      <input name="message" maxLength={1000} required />
                    </label>
                    <SaveButton pending={pending}>
                      {t("I-send", "Send")}
                    </SaveButton>
                  </>
                )}
              </OwnerForm>
            )}
            {mode === "owner" &&
              !demo &&
              booking.status === "approved" &&
              today >= booking.move_in &&
              today < booking.ends_on &&
              allocations
                .filter((allocation) => allocation.booking_id === booking.id)
                .map((allocation) => (
                  <details key={allocation.bed_id}>
                    <summary>
                      {t(
                        "I-record ang tenant at deposit/advance",
                        "Record tenant and deposit/advance",
                      )}
                      {allocation.label ? (
                        ` · ${allocation.label}`
                      ) : (
                        <Copy text={""} />
                      )}
                    </summary>
                    <OwnerForm
                      action={addBookedTenant.bind(
                        null,
                        booking.id,
                        allocation.bed_id,
                      )}
                    >
                      {(pending) => (
                        <>
                          <label>
                            {t("Pangalan ng tenant")}
                            <input
                              name="tenant_name"
                              defaultValue={
                                booking.occupants === 1
                                  ? booking.applicant_name
                                  : ""
                              }
                              maxLength={100}
                              required
                            />
                          </label>
                          <label>
                            {t("Deposit at advance notes")}
                            <textarea
                              name="deposit"
                              rows={2}
                              maxLength={2000}
                            />
                          </label>
                          <SaveButton pending={pending}>
                            {t(
                              "I-record sa rent tracker",
                              "Record in rent tracker",
                            )}
                          </SaveButton>
                        </>
                      )}
                    </OwnerForm>
                  </details>
                ))}
          </article>
        );
      })}
    </section>
  );
}

export function BookingButton({
  action,
  label,
  primary,
  confirm,
}: {
  action: OwnerAction;
  label: string;
  primary?: boolean;
  confirm?: string;
}) {
  const { t } = useLanguage();
  return (
    <OwnerForm action={action} confirm={confirm}>
      {(pending) => (
        <button
          className={`button ${primary ? "button-primary" : "button-outline"}`}
          type="submit"
          disabled={pending}
        >
          {pending ? t("Sandali…") : t(label)}
        </button>
      )}
    </OwnerForm>
  );
}

export function BookingContactEditor({
  houseId,
  name,
  contact,
  action,
}: {
  houseId: string;
  name: string;
  contact?: BookingContact;
  action?: OwnerAction;
}) {
  const { t } = useLanguage();
  return (
    <details className="owner-subpanel">
      <summary>{name}</summary>
      <OwnerForm action={action ?? saveBookingContact.bind(null, houseId)}>
        {(pending) => (
          <>
            <label>
              {t("Private phone (+63…)")}
              <input
                type="tel"
                name="phone"
                maxLength={28}
                defaultValue={contact?.phone ?? ""}
              />
            </label>
            <label>
              {t(
                "Eksaktong address o direksyon (optional)",
                "Exact address or directions (optional)",
              )}
              <textarea
                name="directions"
                defaultValue={contact?.directions ?? ""}
                rows={3}
                maxLength={500}
              />
            </label>
            <SaveButton pending={pending}>
              {t("I-save ang private contact", "Save private contact")}
            </SaveButton>
          </>
        )}
      </OwnerForm>
    </details>
  );
}
