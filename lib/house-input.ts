import { genderLabels } from "./listings";
import type { Database } from "../src/lib/database.types";

type Tables = Database["public"]["Tables"];

export function value(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function list(form: FormData, key: string) {
  return Array.from(
    new Set(
      value(form, key)
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export function houseInput(form: FormData) {
  const gender = value(form, "gender_policy");
  const messenger = value(form, "messenger_handle");
  const phone = form.has("share_phone")
    ? value(form, "public_phone").replace(/[\s()-]/g, "")
    : "";
  if (messenger && !/^[a-z\d.]{1,100}$/i.test(messenger))
    return {
      error: "Messenger username lang ang ilagay, halimbawa Town.House.",
    };
  if (form.has("share_phone") && !/^\+[1-9]\d{7,14}$/.test(phone))
    return {
      error:
        "Ilagay ang public phone sa international format, kasama ang + at country code.",
    };

  const fields = {
    slug: value(form, "slug").toLowerCase(),
    name: value(form, "name"),
    city: value(form, "city"),
    barangay: value(form, "barangay"),
    landmark: value(form, "landmark"),
    school: value(form, "school"),
    gender_policy: gender as Tables["houses"]["Row"]["gender_policy"],
    description: value(form, "description"),
    amenities: list(form, "amenities"),
    house_rules: list(form, "house_rules"),
    messenger_handle: messenger || null,
    public_phone: phone || null,
  };
  if (
    ![
      fields.name,
      fields.city,
      fields.barangay,
      fields.landmark,
      fields.school,
      fields.description,
    ].every(Boolean) ||
    !Object.hasOwn(genderLabels, gender) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug) ||
    fields.slug.length > 100 ||
    [
      fields.name,
      fields.city,
      fields.barangay,
      fields.landmark,
      fields.school,
    ].some((item) => item.length > 120) ||
    fields.description.length > 3000 ||
    value(form, "amenities").length > 2000 ||
    value(form, "house_rules").length > 2500
  ) {
    return {
      error:
        "Kumpletuhin ang listing. Gumamit ng letters, numbers, at gitling para sa listing URL.",
    };
  }

  return { fields };
}

export function roomInput(form: FormData) {
  const label = value(form, "label");
  if (!label || label.length > 100) return null;
  return { label, is_published: form.has("is_published") };
}

export function bedInput(form: FormData) {
  const label = value(form, "label");
  const peso = value(form, "rent");
  const rent = Math.round(Number(peso) * 100);
  if (
    !label ||
    label.length > 100 ||
    !/^\d+(?:\.\d{1,2})?$/.test(peso) ||
    rent > 2147483647
  )
    return null;
  return {
    label,
    monthly_rent_centavos: rent,
    is_available: form.has("is_available"),
    is_published: form.has("is_published"),
  };
}
