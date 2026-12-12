"use client";

import { Copy, useLanguage } from "../../components/language";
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
  reserved = [],
  action,
  now,
}: {
  room: RentalHouse["rooms"][number];
  occupied: string[];
  reserved?: string[];
  action: OwnerAction;
  now: number;
}) {
  const { t } = useLanguage();
  const held = new Set(reserved);
  const unavailable = new Set([...occupied, ...held]);
  const count = countAvailable(
    room.beds.filter((bed) => !held.has(bed.id)),
    room.is_open,
  );
  const canAdd = room.is_open && vacancyCandidate(room.beds, unavailable, true);
  const canRemove =
    room.is_open && vacancyCandidate(room.beds, unavailable, false);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className={`pill ${count ? "vacancy" : "neutral"}`}>
          {room.is_open ? (
            count ? (
              t(`${count} bakanteng bed`, vacancyLabel(count))
            ) : (
              t(vacancyLabel(0))
            )
          ) : (
            <Copy text={"Closed · Vacancy hidden"} />
          )}
        </span>
        <span className="muted">
          {room.beds.length} <Copy text={"total beds"} />
        </span>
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
              aria-label={t(
                `Bawasan ang available beds sa ${room.label}`,
                `Decrease available beds in ${room.label}`,
              )}
              disabled={pending || !canRemove}
            >
              −
            </button>
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value="plus"
              aria-label={t(
                `Dagdagan ang available beds sa ${room.label}`,
                `Increase available beds in ${room.label}`,
              )}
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
              {room.is_open ? (
                <Copy text="Markahang full" />
              ) : (
                <Copy text="May bakante" />
              )}
            </button>
            <button
              className="button button-outline"
              type="submit"
              name="vacancy"
              value="confirm"
              disabled={pending}
            >
              <Copy text={"I-confirm ulit"} />
            </button>
          </div>
        )}
      </OwnerForm>
    </>
  );
}
