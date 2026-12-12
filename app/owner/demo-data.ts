"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { FormState } from "../../components/owner-form";
import { demoRentals, demoVacancyCookie } from "../../lib/demo-rentals";
import { billable, manilaDate, validDate } from "../../lib/rent";
import { field, paymentInput, tenantInput } from "../../lib/rent-input";
import { countAvailable, vacancyCandidate } from "../../lib/vacancy";

const key = "tuluyan-demo-rentals-v1";
const event = "tuluyan-demo-rentals-updated";
const snapshot = () => localStorage.getItem(key);
const serverSnapshot = () => null;
function subscribe(onChange: () => void) {
  window.addEventListener(event, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(event, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse(raw: string | null, today: string) {
  return raw
    ? (JSON.parse(raw) as ReturnType<typeof demoRentals>)
    : demoRentals(today);
}

export function useDemoRentals(today: string) {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => parse(raw, today), [raw, today]);
}

function save(data: ReturnType<typeof demoRentals>): FormState {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    // Share only public vacancy counts with this browser's demo listings.
    const vacancy = data.houses.map(({ slug, rooms: [room] }) => ({
      slug,
      count: countAvailable(room.beds, room.is_open),
      confirmed: room.vacancy_confirmed_at,
    }));
    document.cookie = `${demoVacancyCookie}=${encodeURIComponent(JSON.stringify(vacancy))}; Path=/; SameSite=Lax; Max-Age=31536000`;
    window.dispatchEvent(new Event(event));
    return { notice: "Na-save sa demo browser." };
  } catch {
    return { error: "Hindi ma-save sa browser ang demo records." };
  }
}

export async function updateDemoVacancy(
  roomId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const data = parse(snapshot(), manilaDate());
  const room = data.houses
    .flatMap((house) => house.rooms)
    .find((item) => item.id === roomId);
  if (!room) return { error: "Hindi makita ang demo room." };
  const command = field(form, "vacancy");
  if (command === "open" || command === "close") {
    room.is_open = command === "open";
  } else if (command === "plus" || command === "minus") {
    const occupied = new Set(
      data.tenants
        .filter((tenant) => !tenant.move_out_on)
        .map((tenant) => tenant.bed_id),
    );
    const bed =
      room.is_open && vacancyCandidate(room.beds, occupied, command === "plus");
    if (!bed) return { error: "Walang bed na puwedeng baguhin." };
    bed.is_available = command === "plus";
  }
  room.vacancy_confirmed_at = new Date().toISOString();
  return save(data);
}

export async function updateDemoRental(
  operation: "save" | "move-out" | "delete" | "pay",
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const today = manilaDate();
  const data = parse(snapshot(), today);
  const tenant = data.tenants.find((item) => item.id === id);
  const rooms = data.houses.flatMap((house) => house.rooms);
  if (id && !tenant) return { error: "Hindi makita ang demo tenant." };

  function setVacancy(bedId: string, available: boolean) {
    const room = rooms.find((item) =>
      item.beds.some((bed) => bed.id === bedId),
    );
    const bed = room?.beds.find((item) => item.id === bedId);
    if (room && bed && bed.is_available !== available) {
      bed.is_available = available;
      room.vacancy_confirmed_at = new Date().toISOString();
    }
  }

  if (operation === "save") {
    const fields = tenantInput(form, today);
    if (
      !fields ||
      !rooms.some((room) =>
        room.beds.some((bed) => bed.id === fields.bed_id),
      ) ||
      (tenant?.move_out_on &&
        (fields.bed_id !== tenant.bed_id ||
          fields.move_in_on > tenant.move_out_on))
    )
      return { error: "Pakisuri ang tenant details, petsa at bed assignment." };
    if (
      !tenant?.move_out_on &&
      data.tenants.some(
        (item) =>
          item.id !== id && !item.move_out_on && item.bed_id === fields.bed_id,
      )
    )
      return { error: "May naka-assign nang tenant sa bed na ito." };
    if (tenant) {
      if (!tenant.move_out_on && tenant.bed_id !== fields.bed_id)
        setVacancy(tenant.bed_id, true);
      Object.assign(tenant, fields);
    } else {
      data.tenants.push({
        ...fields,
        id: crypto.randomUUID(),
        move_out_on: null,
      });
    }
    if (!tenant?.move_out_on) setVacancy(fields.bed_id, false);
  } else if (!tenant) {
    return { error: "Hindi makita ang demo tenant." };
  } else if (operation === "move-out") {
    const date = field(form, "move_out_on");
    if (
      tenant.move_out_on ||
      !validDate(date) ||
      date < tenant.move_in_on ||
      date > today
    )
      return { error: "Pumili ng petsa mula move-in hanggang ngayong araw." };
    tenant.move_out_on = date;
    setVacancy(tenant.bed_id, true);
  } else if (operation === "delete") {
    if (data.payments.some((payment) => payment.tenant_id === id))
      return {
        error:
          "May payment records pa ang tenant. Gamitin ang move-out para ma-release ang bed.",
      };
    data.tenants = data.tenants.filter((item) => item.id !== id);
    if (!tenant.move_out_on) setVacancy(tenant.bed_id, true);
  } else {
    const fields = paymentInput(form, today);
    if (!fields || !billable(tenant, fields.rent_month))
      return {
        error: "Pakisuri ang rent month, payment date at paraan ng bayad.",
      };
    const received = data.payments
      .filter(
        (payment) =>
          payment.tenant_id === id &&
          payment.rent_month === fields.rent_month &&
          payment.received_on,
      )
      .reduce((sum, payment) => sum + payment.amount_centavos, 0);
    if (received < tenant.monthly_rent_centavos) {
      data.payments.push({
        ...fields,
        tenant_id: tenant.id,
        amount_centavos: tenant.monthly_rent_centavos - received,
      });
    }
  }
  return save(data);
}
