"use client";

import { OwnerForm, type OwnerAction } from "../../components/owner-form";
import { Confirmation } from "../../components/listing-parts";
import {
  countAvailable,
  vacancyCandidate,
  vacancyLabel,
} from "../../lib/vacancy";
import type { RentalHouse } from "../../src/lib/rent-owner";

export function VacancyControls({
  room,
  occupied,
  action,
  now,
}: {
  room: RentalHouse["rooms"][number];
  occupied: string[];
  action: OwnerAction;
  now: number;
}) {
  const unavailable = new Set(occupied);
  const count = countAvailable(room.beds, room.is_open);
  const canAdd = room.is_open && vacancyCandidate(room.beds, unavailable, true);
  const canRemove =
    room.is_open && vacancyCandidate(room.beds, unavailable, false);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`pill ${count ? "vacancy" : "neutral"}`}>
          {room.is_open ? vacancyLabel(count) : "Closed · Vacancy hidden"}
        </span>
        <span className="muted">{room.beds.length} total beds</span>
      </div>
      <div className="muted flex flex-wrap items-center gap-2 text-sm">
        <Confirmation confirmed={room.vacancy_confirmed_at} now={now} />
      </div>
      <OwnerForm action={action}>
        {(pending) => (
          <div className="flex flex-wrap gap-2">
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value="minus"
              aria-label={`Bawasan ang available beds sa ${room.label}`}
              disabled={pending || !canRemove}
            >
              −
            </button>
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value="plus"
              aria-label={`Dagdagan ang available beds sa ${room.label}`}
              disabled={pending || !canAdd}
            >
              +
            </button>
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value={room.is_open ? "close" : "open"}
              disabled={pending}
            >
              {room.is_open ? "Isara ang vacancy" : "Buksan ang vacancy"}
            </button>
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value="confirm"
              disabled={pending}
            >
              I-confirm ulit
            </button>
          </div>
        )}
      </OwnerForm>
    </>
  );
}
