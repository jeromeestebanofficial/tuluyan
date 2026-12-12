"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "../../components/owner-form";
import { bookingFields, bookingPhone } from "../../lib/booking";
import { manilaDate } from "../../lib/rent";
import { getOwnerSession } from "../../src/lib/owner";
import { ownerClient } from "../../src/lib/supabase-server";

function refresh() {
  revalidatePath("/", "layout");
}

export async function requestBooking(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const fields = bookingFields(form);
  if (!fields)
    return { error: "Pakisuri ang booking details at contact number." };
  const client = await ownerClient();
  if (!client) return { error: "Hindi ma-send ang booking request." };
  const result = await client.rpc("request_booking", {
    ...fields,
    room: String(form.get("room") ?? ""),
    bed: String(form.get("bed") ?? "") || null,
  });
  if (result.error || !result.data)
    return {
      error:
        "Hindi ma-send ang booking request. Pakisuri ang listing at mga petsa.",
    };
  refresh();
  return { notice: "Na-send ang booking request." };
}

export async function changeBooking(
  booking: string,
  operation: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const client = await ownerClient();
  const body = String(form.get("message") ?? "").trim();
  if (!client || (operation === "message" && (!body || body.length > 1000)))
    return { error: "Pakisuri ang mensahe." };
  const { data, error } = await client.rpc("change_booking", {
    booking,
    operation,
    body,
  });
  if (error) return { error: "Hindi na-update ang booking." };
  refresh();
  if (data === "unavailable")
    return { error: "May naka-reserve o occupied na bed sa petsang ito." };
  if (data === "expired")
    return { error: "Nag-expire na ang booking request." };
  return { notice: "Na-update ang booking." };
}

export async function saveBookingContact(
  houseId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getOwnerSession();
  if (!session?.owner) return { error: "Hindi ma-access ang owner account." };
  const raw = String(form.get("phone") ?? "");
  const phone = bookingPhone(raw);
  const directions = String(form.get("directions") ?? "").trim();
  if ((raw.trim() && !phone) || directions.length > 500)
    return { error: "Pakisuri ang private contact details." };
  const { error } = await session.client.from("booking_house_contacts").upsert({
    house_id: houseId,
    owner_id: session.owner.id,
    phone,
    directions,
  });
  if (error) return { error: "Hindi na-save ang private contact details." };
  refresh();
  return { notice: "Na-save na." };
}

export async function addBookedTenant(
  bookingId: string,
  bedId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getOwnerSession();
  if (!session?.owner) return { error: "Hindi ma-access ang owner account." };
  const { client, owner } = session;
  const [booking, bed] = await Promise.all([
    client
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .eq("owner_id", owner.id)
      .eq("status", "approved")
      .maybeSingle(),
    client
      .from("beds")
      .select("monthly_rent_centavos")
      .eq("id", bedId)
      .eq("owner_id", owner.id)
      .maybeSingle(),
  ]);
  const name = String(form.get("tenant_name") ?? "").trim();
  const note = String(form.get("deposit") ?? "").trim();
  if (
    !booking.data ||
    !bed.data ||
    !name ||
    name.length > 100 ||
    note.length > 2000 ||
    manilaDate() < booking.data.move_in ||
    manilaDate() >= booking.data.ends_on
  )
    return {
      error:
        "Puwedeng i-record ang tenant mula sa move-in date hanggang matapos ang booking.",
    };
  const { error } = await client.from("tenants").insert({
    booking_id: bookingId,
    owner_id: owner.id,
    bed_id: bedId,
    display_name: name,
    monthly_rent_centavos: bed.data.monthly_rent_centavos,
    due_day: 5,
    move_in_on: booking.data.move_in,
    deposit_advance_notes: note,
    phone: booking.data.phone,
    messenger_handle: null,
  });
  if (error)
    return {
      error:
        "Hindi na-record ang tenant. Baka may tenant na o susunod na reservation sa bed.",
    };
  refresh();
  return { notice: "Na-record ang tenant sa rent tracker." };
}

export async function markNotifications(): Promise<FormState> {
  const client = await ownerClient();
  const user = await client?.auth.getUser();
  if (!client || !user?.data.user) return { error: "Mag-log in muna." };
  const { error } = await client
    .from("booking_notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.data.user.id)
    .is("read_at", null);
  if (error) return { error: "Hindi na-update ang notifications." };
  refresh();
  return { notice: "Na-save na." };
}
