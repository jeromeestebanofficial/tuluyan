import type { User } from "@supabase/supabase-js";
import type { AccountRole } from "../../lib/account";
import type { ownerClient } from "./supabase-server";

export async function getAccountRole(
  client: NonNullable<Awaited<ReturnType<typeof ownerClient>>>,
  user: User,
): Promise<AccountRole> {
  const [profile, owner] = await Promise.all([
    client.from("profiles").select("role").eq("user_id", user.id).maybeSingle(),
    client.from("owners").select("id").eq("user_id", user.id).maybeSingle(),
  ]);
  if (profile.error || owner.error)
    throw new Error("Could not check account role");
  if (profile.data?.role === "admin") return "admin";
  if (owner.data || user.user_metadata.account_role === "owner") return "owner";
  return "student";
}
