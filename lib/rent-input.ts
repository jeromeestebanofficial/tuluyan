import { monthStart, paymentMethods, validDate } from "./rent";

export const field = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim();

export function tenantInput(form: FormData, today: string) {
  const name = field(form, "display_name");
  const bed = field(form, "bed_id");
  const moveIn = field(form, "move_in_on");
  const peso = field(form, "rent");
  const rent = Math.round(Number(peso) * 100);
  const due = Number(field(form, "due_day"));
  const notes = field(form, "deposit_advance_notes");
  const phone = field(form, "phone").replace(/[\s()-]/g, "");
  const messenger = field(form, "messenger_handle");
  if (
    !name ||
    name.length > 100 ||
    !bed ||
    !validDate(moveIn) ||
    moveIn > today ||
    !/^\d+(?:\.\d{1,2})?$/.test(peso) ||
    rent > 2147483647 ||
    !Number.isInteger(due) ||
    due < 1 ||
    due > 31 ||
    notes.length > 2000 ||
    (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) ||
    (messenger && !/^[a-z\d.]{1,100}$/i.test(messenger))
  )
    return null;

  return {
    display_name: name,
    bed_id: bed,
    move_in_on: moveIn,
    monthly_rent_centavos: rent,
    due_day: due,
    deposit_advance_notes: notes,
    phone: phone || null,
    messenger_handle: messenger || null,
  };
}

export function paymentInput(form: FormData, today: string) {
  const month = `${field(form, "rent_month")}-01`;
  const date = field(form, "received_on");
  const method = field(form, "method");
  const note = field(form, "reference_note");
  if (
    !validDate(month) ||
    month > monthStart(today) ||
    !validDate(date) ||
    date > today ||
    !Object.hasOwn(paymentMethods, method) ||
    note.length > 500
  )
    return null;

  return {
    rent_month: month,
    received_on: date,
    method: method as keyof typeof paymentMethods,
    reference_note: note,
  };
}
