"use server";

import { houseInput } from "../../../lib/house-input";
import { getOwnerSession } from "../../../src/lib/owner";

const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export async function beginQuickPost(id: string, form: FormData) {
  if (!uuid.test(id)) return { error: "Hindi ma-save ang draft." };
  const session = await getOwnerSession();
  if (!session?.owner) return { error: "Hindi ma-access ang owner account." };
  const { client, owner } = session;
  const input = houseInput(form);
  if (!input.fields) return { error: input.error };
  const { data: existing, error: lookup } = await client
    .from("houses")
    .select("slug, is_published, admin_hidden")
    .eq("id", id)
    .eq("owner_id", owner.id)
    .maybeSingle();
  if (lookup || existing?.admin_hidden)
    return { error: "Hindi ma-save ang draft." };
  if (existing?.is_published) return { slug: existing.slug, published: true };
  const result = existing
    ? await client
        .from("houses")
        .update(input.fields)
        .eq("id", id)
        .eq("owner_id", owner.id)
        .eq("is_published", false)
        .eq("admin_hidden", false)
        .select("slug")
        .maybeSingle()
    : await client
        .from("houses")
        .insert({ ...input.fields, owner_id: owner.id, id })
        .select("slug")
        .single();
  if (result.error || !result.data)
    return { error: "Hindi ma-save ang draft." };
  return { slug: result.data.slug };
}
