"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "../../components/owner-form";
import { bedInput, houseInput, roomInput, value } from "../../lib/house-input";
import { getOwnerSession } from "../../src/lib/owner";
import { PHOTO_BUCKET } from "../../src/lib/supabase";

function errorMessage(error: { code?: string }, fallback: string) {
  if (error.code === "23505")
    return {
      error:
        "May kaparehong pangalan o listing URL na. Gumamit ng ibang value.",
    };
  if (error.code === "23503")
    return {
      error:
        "May nakakabit pang record, gaya ng tenant, kaya hindi ito puwedeng burahin.",
    };
  return { error: fallback };
}

async function ownedHouse(houseId: string) {
  const session = await getOwnerSession();
  if (!session?.owner) return null;
  const { client, owner } = session;
  const { data, error } = await client
    .from("houses")
    .select("id, slug")
    .eq("id", houseId)
    .eq("owner_id", owner.id)
    .maybeSingle();
  return !error && data ? { client, ownerId: owner.id, house: data } : null;
}

async function ownedRoom(houseId: string, roomId: string) {
  const context = await ownedHouse(houseId);
  if (!context) return null;
  const { data, error } = await context.client
    .from("rooms")
    .select("id")
    .eq("house_id", houseId)
    .eq("id", roomId)
    .eq("owner_id", context.ownerId)
    .maybeSingle();
  return !error && data ? context : null;
}

function refresh(houseId: string) {
  revalidatePath("/owner/");
  revalidatePath(`/owner/houses/${houseId}/`);
}

const missing = {
  error: "Hindi ma-access ang record. Pakisuri kung naka-log in ka.",
};
const saved = { notice: "Na-save na." };

export async function createOwner(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getOwnerSession();
  if (!session) return missing;
  if (session.owner) redirect("/owner/");

  const displayName = value(form, "display_name");
  if (!displayName || displayName.length > 100)
    return { error: "Maglagay ng display name (hanggang 100 character)." };
  const { error } = await session.client
    .from("owners")
    .insert({ display_name: displayName });
  if (error && error.code !== "23505")
    return { error: "Hindi nagawa ang owner profile. Subukan ulit." };
  revalidatePath("/owner/");
  redirect("/owner/");
}

export async function saveHouse(
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const session = await getOwnerSession();
  if (!session?.owner) return missing;
  const { client, owner } = session;
  const input = houseInput(form);
  if (!input.fields) return { error: input.error };
  const fields = { ...input.fields, is_published: form.has("is_published") };

  const result = id
    ? await client
        .from("houses")
        .update(fields)
        .eq("id", id)
        .eq("owner_id", owner.id)
        .select("id")
        .maybeSingle()
    : await client
        .from("houses")
        .insert({ ...fields, owner_id: owner.id })
        .select("id")
        .single();
  if (result.error)
    return errorMessage(result.error, "Hindi na-save ang house.");
  if (!result.data) return missing;
  refresh(result.data.id);
  if (!id) redirect(`/owner/houses/${result.data.id}/`);
  return saved;
}

export async function saveRoom(
  houseId: string,
  roomId: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const context = await ownedHouse(houseId);
  if (!context) return missing;
  const { client, ownerId } = context;
  const fields = roomInput(form);
  if (!fields) return { error: "Maglagay ng room name (hanggang 100 character)." };
  const result = roomId
    ? await client
        .from("rooms")
        .update(fields)
        .eq("id", roomId)
        .eq("house_id", houseId)
        .eq("owner_id", ownerId)
        .select("id")
        .maybeSingle()
    : await client
        .from("rooms")
        .insert({ ...fields, house_id: houseId, owner_id: ownerId })
        .select("id")
        .single();
  if (result.error)
    return errorMessage(result.error, "Hindi na-save ang room.");
  if (!result.data) return missing;
  refresh(houseId);
  return saved;
}

export async function setRoomVacancy(
  houseId: string,
  roomId: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const command = form.get("vacancy");
  if (
    typeof command !== "string" ||
    !["open", "close", "confirm", "plus", "minus"].includes(command)
  )
    return { error: "Pumili ng vacancy action." };
  const context = await ownedRoom(houseId, roomId);
  if (!context) return missing;
  const { error } =
    command === "plus" || command === "minus"
      ? await context.client.rpc("adjust_room_vacancy", {
          room_id: roomId,
          available: command === "plus",
        })
      : await context.client.rpc("confirm_room_vacancy", {
          room_id: roomId,
          available: command === "confirm" ? null : command === "open",
        });
  if (error) return { error: "Hindi na-confirm ang vacancy." };
  refresh(houseId);
  revalidatePath("/");
  revalidatePath(`/listings/${context.house.slug}/`);
  return { notice: "Na-confirm ang vacancy." };
}

export async function saveBed(
  houseId: string,
  roomId: string,
  bedId: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const context = await ownedRoom(houseId, roomId);
  if (!context) return missing;
  const { client, ownerId } = context;
  const fields = bedInput(form);
  if (!fields) return { error: "Maglagay ng bed name at valid na monthly rent." };
  const result = bedId
    ? await client
        .from("beds")
        .update(fields)
        .eq("id", bedId)
        .eq("room_id", roomId)
        .eq("owner_id", ownerId)
        .select("id")
        .maybeSingle()
    : await client
        .from("beds")
        .insert({ ...fields, room_id: roomId, owner_id: ownerId })
        .select("id")
        .single();
  if (result.error?.code === "23514")
    return { error: "May naka-assign na tenant sa bed na ito." };
  if (result.error) return errorMessage(result.error, "Hindi na-save ang bed.");
  if (!result.data) return missing;
  refresh(houseId);
  return saved;
}

export async function removeRecord(
  resource: "houses" | "rooms" | "beds" | "photos",
  houseId: string,
  id: string,
  roomId: string | null,
): Promise<FormState> {
  if (resource === "beds" && !roomId) return missing;
  const context = roomId
    ? await ownedRoom(houseId, roomId)
    : await ownedHouse(houseId);
  if (!context) return missing;
  const { client, ownerId } = context;
  const photos = ["houses", "photos"].includes(resource)
    ? await (resource === "houses"
        ? client
            .from("photos")
            .select("storage_path")
            .eq("house_id", houseId)
            .eq("owner_id", ownerId)
        : client
            .from("photos")
            .select("storage_path")
            .eq("house_id", houseId)
            .eq("owner_id", ownerId)
            .eq("id", id))
    : null;
  if (photos?.error)
    return { error: "Hindi ma-check ang photo files. Subukan ulit." };

  const deletion =
    resource === "rooms" || resource === "photos"
      ? client.from(resource).delete().eq("house_id", houseId)
      : resource === "beds"
        ? client.from("beds").delete().eq("room_id", roomId!)
        : client.from("houses").delete().eq("id", houseId);
  const { data, error } = await deletion
    .eq("id", id)
    .eq("owner_id", ownerId)
    .select("id")
    .maybeSingle();
  if (error) return errorMessage(error, "Hindi nabura ang record.");
  if (!data) return missing;

  const paths =
    photos?.data?.flatMap((photo) => photo.storage_path ?? []) ?? [];
  const { error: storageError } = paths.length
    ? await client.storage.from(PHOTO_BUCKET).remove(paths)
    : { error: null };
  refresh(houseId);
  if (resource === "houses")
    redirect(storageError ? "/owner/?cleanup=failed" : "/owner/");
  return storageError
    ? { notice: "Nabura ang listing record. Hindi nabura ang file sa Storage." }
    : { notice: "Nabura na." };
}
