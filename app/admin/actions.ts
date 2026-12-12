"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "../../components/owner-form";
import { houseInput } from "../../lib/house-input";
import { planInput } from "../../lib/admin-input";
import { getAdminSession } from "../../src/lib/admin";

const forbidden = { error: "Kailangan ng admin role." };
const saved = { notice: "Na-save na." };

function refreshListings() {
  revalidatePath("/admin/");
  revalidatePath("/owner/");
  revalidatePath("/owner/houses/[id]", "page");
  revalidatePath("/");
  revalidatePath("/listings/[slug]", "page");
}

export async function moderateHouse(
  id: string,
  operation: "verify" | "hide" | "publish",
): Promise<FormState> {
  const session = await getAdminSession();
  if (session.status !== "admin") return forbidden;
  if (!["verify", "hide", "publish"].includes(operation))
    return { error: "Pumili ng listing action." };
  const { error } =
    operation === "verify"
      ? await session.client.rpc("record_house_visit", { house_id: id })
      : await session.client.rpc("moderate_house", {
          house_id: id,
          publish: operation === "publish",
        });
  if (error) return { error: "Hindi na-update ang listing. Subukan ulit." };
  refreshListings();
  return saved;
}

export async function editHouse(
  id: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getAdminSession();
  if (session.status !== "admin") return forbidden;
  const input = houseInput(form);
  if (!input.fields) return { error: input.error };
  const { data, error } = await session.client
    .from("houses")
    .update(input.fields)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error?.code === "23505")
    return { error: "May kaparehong listing URL na." };
  if (error || !data) return { error: "Hindi na-save ang house details." };
  refreshListings();
  return saved;
}

export async function savePlan(
  ownerId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getAdminSession();
  if (session.status !== "admin") return forbidden;
  const fields = planInput(ownerId, form);
  if (!fields)
    return { error: "Pakisuri ang plan, mga petsa at payment method." };
  const { error } = await session.client.from("owner_plans").upsert(fields);
  if (error) return { error: "Hindi na-save ang plan." };
  revalidatePath("/admin/");
  return saved;
}
