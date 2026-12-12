"use client";

import { useMemo } from "react";
import type { FormState } from "../../components/owner-form";
import { demoRentals, type DemoData } from "../../lib/demo-rentals";
import { demoStore, readDemoJson } from "../../lib/demo-store";
import { manilaDate } from "../../lib/rent";

const store = demoStore("tuluyan-demo-directory-v2");
const legacy = demoStore("tuluyan-demo-rentals-v1");

function parse(
  raw: string | null,
  today: string,
  oldRaw: string | null,
): DemoData {
  const initial = demoRentals(today);
  if (raw) return readDemoJson(raw, initial);
  const old = readDemoJson<DemoData | null>(oldRaw, null);
  if (!old) return initial;
  return {
    ...initial,
    tenants: old.tenants,
    payments: old.payments,
    houses: initial.houses.map((house, index) => ({
      ...house,
      rooms: house.rooms.map((room, roomIndex) => {
        const previous = old.houses[index]?.rooms[roomIndex];
        return previous
          ? {
              ...room,
              is_open: previous.is_open,
              vacancy_confirmed_at: previous.vacancy_confirmed_at,
              beds: room.beds.map((bed, bedIndex) => ({
                ...bed,
                is_available:
                  previous.beds[bedIndex]?.is_available ?? bed.is_available,
              })),
            }
          : room;
      }),
    })),
  };
}

export function useDemoRentals(today: string) {
  const raw = store.useValue();
  const old = legacy.useValue();
  return useMemo(() => parse(raw, today, old), [raw, today, old]);
}

export function current() {
  return parse(store.read(), manilaDate(), legacy.read());
}

export function save(data: DemoData): FormState {
  try {
    store.write(JSON.stringify(data));
    return { notice: "Na-save sa demo browser." };
  } catch {
    return {
      error:
        "Hindi ma-save sa browser ang demo records. Bawasan ang photos o i-check ang browser storage.",
    };
  }
}
