"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "../../../components/owner-form";
import { manilaDate, validDate } from "../../../lib/rent";
import { field, paymentInput, tenantInput } from "../../../lib/rent-input";
import { requireRentalOwner } from "../../../src/lib/rent-owner";

export async function updateRental(
  operation: "save" | "move-out" | "delete" | "pay",
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await requireRentalOwner();
  if (!session) return { error: "Hindi ma-access ang owner account." };
  const { client, ownerId } = session;
  const today = manilaDate();
  const result = id
    ? await client
        .from("tenants")
        .select("bed_id, move_out_on, move_in_on")
        .eq("owner_id", ownerId)
        .eq("id", id)
        .maybeSingle()
    : null;
  if (id && !result?.data) return { error: "Hindi ma-access ang tenant." };
  const tenant = result?.data;
  let error;
  let changed = true;

  if (operation === "save") {
    const fields = tenantInput(form, today);
    if (
      !fields ||
      (tenant?.move_out_on &&
        (fields.bed_id !== tenant.bed_id ||
          fields.move_in_on > tenant.move_out_on))
    ) {
      return { error: "Pakisuri ang tenant details, petsa at bed assignment." };
    }
    if (id && tenant) {
      const query = client
        .from("tenants")
        .update(fields)
        .eq("owner_id", ownerId)
        .eq("id", id);
      const updated = await (
        tenant.move_out_on
          ? query.eq("move_out_on", tenant.move_out_on)
          : query.is("move_out_on", null)
      )
        .select("id")
        .maybeSingle();
      error = updated.error;
      changed = Boolean(updated.data);
    } else {
      ({ error } = await client
        .from("tenants")
        .insert({ ...fields, owner_id: ownerId }));
    }
  } else if (!id || !tenant) {
    return { error: "Hindi ma-access ang tenant." };
  } else if (operation === "move-out") {
    const date = field(form, "move_out_on");
    if (!validDate(date) || date < tenant.move_in_on || date > today) {
      return { error: "Pumili ng petsa mula move-in hanggang ngayong araw." };
    }
    const updated = await client
      .from("tenants")
      .update({ move_out_on: date })
      .eq("owner_id", ownerId)
      .eq("id", id)
      .is("move_out_on", null)
      .lte("move_in_on", date)
      .select("id")
      .maybeSingle();
    error = updated.error;
    changed = Boolean(updated.data);
  } else if (operation === "delete") {
    const removed = await client
      .from("tenants")
      .delete()
      .eq("owner_id", ownerId)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    error = removed.error;
    changed = Boolean(removed.data);
  } else if (operation === "pay") {
    const fields = paymentInput(form, today);
    if (!fields)
      return {
        error: "Pakisuri ang rent month, payment date at paraan ng bayad.",
      };
    ({ error } = await client.rpc("mark_rent_paid", {
      rental_tenant_id: id,
      for_month: fields.rent_month,
      paid_on: fields.received_on,
      paid_via: fields.method,
      note: fields.reference_note,
    }));
  } else {
    return { error: "Hindi kilala ang action." };
  }

  if (error?.code === "23505")
    return { error: "May naka-assign nang tenant sa bed na ito." };
  if (
    (error?.code === "23503" || error?.code === "23001") &&
    operation === "delete"
  )
    return {
      error:
        "May payment records pa ang tenant. Gamitin ang move-out para ma-release ang bed.",
    };
  if (error?.code === "23514" && operation === "pay")
    return {
      error:
        "Pumili ng rent month na sakop ng tenancy at petsa ng bayad hanggang ngayon.",
    };
  if (error || !changed)
    return { error: "Hindi na-save ang pagbabago. I-refresh at subukan ulit." };

  revalidatePath("/owner/", "layout");
  revalidatePath("/");
  revalidatePath("/listings/[slug]/", "page");
  return {
    notice: operation === "pay" ? "Na-record ang rent status." : "Na-save na.",
  };
}
