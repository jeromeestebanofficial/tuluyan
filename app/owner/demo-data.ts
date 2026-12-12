"use client";

import type { FormState } from "../../components/owner-form";
import { demoOwner, type DemoData } from "../../lib/demo-rentals";
import { current, save } from "./demo-records";
export { useDemoRentals } from "./demo-records";
import { bedInput, houseInput, roomInput } from "../../lib/house-input";
import { planInput } from "../../lib/admin-input";
import { demoRole } from "./demo-auth";
import { billable, manilaDate, validDate } from "../../lib/rent";
import { field, paymentInput, tenantInput } from "../../lib/rent-input";
import { vacancyCandidate } from "../../lib/vacancy";

const missing = { error: "Hindi makita ang demo record." };

export async function saveDemoHouse(
  id: string | null,
  admin: boolean,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (admin && demoRole() !== "admin")
    return { error: "Kailangan ng demo admin role." };
  const input = houseInput(form);
  if (!input.fields) return { error: input.error };
  const fields = input.fields;
  const data = current();
  const house = data.houses.find((item) => item.id === id);
  if (id && !house) return missing;
  if (data.houses.some((item) => item.id !== id && item.slug === fields.slug))
    return { error: "May kaparehong listing URL na." };
  if (house) {
    if (
      house.name !== fields.name ||
      house.city !== fields.city ||
      house.barangay !== fields.barangay ||
      house.landmark !== fields.landmark
    )
      house.admin_visited_at = null;
    Object.assign(house, fields);
    if (!admin) house.is_published = form.has("is_published");
  } else {
    data.houses.push({
      ...fields,
      id: crypto.randomUUID(),
      owner_id: demoOwner.id,
      created_at: new Date().toISOString(),
      rooms: [],
      photos: [],
      is_published: form.has("is_published"),
      vacancy_confirmed_on: null,
      admin_visited_at: null,
      admin_hidden: false,
    });
  }
  return save(data);
}

export async function saveDemoRoom(
  houseId: string,
  roomId: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const data = current();
  const house = data.houses.find((item) => item.id === houseId);
  if (!house) return missing;
  const room = house.rooms.find((item) => item.id === roomId);
  if (roomId && !room) return missing;
  const fields = roomInput(form);
  if (!fields)
    return { error: "Maglagay ng room name (hanggang 100 character)." };
  if (
    house.rooms.some(
      (item) => item.id !== roomId && item.label === fields.label,
    )
  )
    return { error: "May kaparehong pangalan ng room." };
  if (room) Object.assign(room, fields);
  else
    house.rooms.push({
      ...fields,
      id: crypto.randomUUID(),
      owner_id: house.owner_id,
      house_id: houseId,
      created_at: new Date().toISOString(),
      is_open: true,
      vacancy_confirmed_at: null,
      beds: [],
    });
  return save(data);
}

export async function saveDemoBed(
  houseId: string,
  roomId: string,
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const data = current();
  const house = data.houses.find((item) => item.id === houseId);
  const room = house?.rooms.find((item) => item.id === roomId);
  if (!house || !room) return missing;
  const bed = room.beds.find((item) => item.id === id);
  if (id && !bed) return missing;
  const fields = bedInput(form);
  if (!fields)
    return { error: "Maglagay ng bed name at valid na monthly rent." };
  if (room.beds.some((item) => item.id !== id && item.label === fields.label))
    return { error: "May kaparehong pangalan ng bed." };
  if (
    fields.is_available &&
    data.tenants.some((tenant) => tenant.bed_id === id && !tenant.move_out_on)
  )
    return { error: "May naka-assign na tenant sa bed na ito." };
  if (
    !bed ||
    bed.is_available !== fields.is_available ||
    bed.is_published !== fields.is_published
  )
    room.vacancy_confirmed_at = new Date().toISOString();
  if (bed) Object.assign(bed, fields);
  else
    room.beds.push({
      ...fields,
      id: crypto.randomUUID(),
      room_id: roomId,
      owner_id: house.owner_id,
      created_at: new Date().toISOString(),
    });
  return save(data);
}

export async function deleteDemoRecord(
  resource: "houses" | "rooms" | "beds" | "photos",
  houseId: string,
  id: string,
  roomId: string | null,
) {
  const data = current();
  const house = data.houses.find((item) => item.id === houseId);
  if (!house) return missing;
  const room = house.rooms.find((item) => item.id === (roomId ?? id));
  const bedIds =
    resource === "houses"
      ? house.rooms.flatMap((item) => item.beds.map((bed) => bed.id))
      : resource === "rooms"
        ? room?.beds.map((bed) => bed.id)
        : resource === "beds"
          ? [id]
          : [];
  if (bedIds && data.tenants.some((tenant) => bedIds.includes(tenant.bed_id)))
    return {
      error:
        "May nakakabit pang tenant record kaya hindi ito puwedeng burahin.",
    };
  if (resource === "houses")
    data.houses = data.houses.filter((item) => item.id !== id);
  if (resource === "rooms")
    house.rooms = house.rooms.filter((item) => item.id !== id);
  if (resource === "photos")
    house.photos = house.photos.filter((item) => item.id !== id);
  if (resource === "beds" && room) {
    room.beds = room.beds.filter((item) => item.id !== id);
    room.vacancy_confirmed_at = new Date().toISOString();
  }
  const result = save(data);
  return result.error ? result : { notice: "Nabura na." };
}

export function saveDemoPhoto(
  houseId: string,
  url: string,
  alt: string,
  published: boolean,
  panorama = false,
  roomLabel = "",
  hash: string | null = null,
) {
  const data = current();
  const house = data.houses.find((item) => item.id === houseId);
  if (!house) return missing;
  house.photos.push({
    id: crypto.randomUUID(),
    owner_id: house.owner_id,
    house_id: houseId,
    url,
    storage_path: null,
    alt_text: alt,
    is_panorama: panorama,
    room_label: roomLabel,
    content_hash: hash,
    sort_order: house.photos.length,
    is_published: published,
    created_at: new Date().toISOString(),
  });
  return save(data);
}

export async function moderateDemoHouse(
  id: string,
  operation: "verify" | "hide" | "publish",
): Promise<FormState> {
  if (demoRole() !== "admin") return { error: "Kailangan ng demo admin role." };
  const data = current();
  const house = data.houses.find((item) => item.id === id);
  if (!house) return missing;
  if (operation === "verify") house.admin_visited_at = new Date().toISOString();
  else {
    house.admin_hidden = operation === "hide";
    house.is_published = operation === "publish";
  }
  return save(data);
}

export async function saveDemoPlan(
  ownerId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  if (demoRole() !== "admin") return { error: "Kailangan ng demo admin role." };
  const plan = planInput(ownerId, form);
  if (!plan || ownerId !== demoOwner.id)
    return { error: "Pakisuri ang plan, mga petsa at payment method." };
  const data = current();
  data.plans = [plan];
  return save(data);
}

export async function updateDemoVacancy(
  roomId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const data = current();
  const room = data.houses
    .flatMap((house) => house.rooms)
    .find((item) => item.id === roomId);
  if (!room) return { error: "Hindi makita ang demo room." };
  const command = field(form, "vacancy");
  if (!["open", "close", "plus", "minus", "confirm"].includes(command))
    return { error: "Pumili ng vacancy action." };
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
  const data = current();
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

export function quickDemoPost(
  id: string,
  form: FormData,
  details: {
    rent: number;
    capacity: number;
    available: number;
    room: string;
    photos: import("../../lib/posting-types").DemoPostPhoto[];
  },
) {
  const input = houseInput(form);
  if (!input.fields) return { error: input.error };
  const data = current();
  const existing = data.houses.find((house) => house.id === id);
  if (existing) return { slug: existing.slug };
  const created_at = new Date().toISOString();
  const owner_id = demoOwner.id;
  const room_id = crypto.randomUUID();
  const house: DemoData["houses"][number] = {
    ...input.fields,
    id,
    owner_id,
    created_at,
    is_published: true,
    vacancy_confirmed_on: null,
    admin_visited_at: null,
    admin_hidden: false,
    rooms: [
      {
        id: room_id,
        house_id: id,
        owner_id,
        created_at,
        label: details.room,
        is_open: true,
        is_published: true,
        vacancy_confirmed_at: created_at,
        beds: Array.from({ length: details.capacity }, (_, index) => ({
          id: crypto.randomUUID(),
          owner_id,
          room_id,
          created_at,
          label: `Bed ${index + 1}`,
          monthly_rent_centavos: details.rent,
          is_available: index < details.available,
          is_published: true,
        })),
      },
    ],
    photos: details.photos.map((photo, index) => ({
      id: photo.id,
      owner_id,
      house_id: id,
      created_at,
      url: photo.url,
      alt_text: photo.alt,
      content_hash: photo.hash,
      is_panorama: photo.panorama,
      room_label: photo.roomLabel,
      storage_path: null,
      sort_order: index,
      is_published: true,
    })),
  };
  const result = save({ ...data, houses: [...data.houses, house] });
  return result.error ? { error: result.error } : { slug: house.slug };
}
