"use server";

import { ownerClient } from "../src/lib/supabase-server";
import type { FormState } from "../components/owner-form";

export async function reportListing(
  id: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const reason = String(form.get("reason"));
  if (!["misleading", "unsafe", "unavailable", "other"].includes(reason))
    return { error: "Pumili ng dahilan." };
  const client = await ownerClient();
  const result = await client?.rpc("report_listing", {
    listing_id: id,
    report_reason: reason,
  });
  return result?.data === true && !result.error
    ? { notice: "Na-send ang report." }
    : { error: "Hindi na-send ang report." };
}
