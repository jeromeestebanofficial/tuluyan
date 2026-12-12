import { cache } from "react";
import { redirect } from "next/navigation";
import { ownerClient } from "./supabase-server";

export const getOwnerSession = cache(async () => {
  const client = await ownerClient();
  if (!client) return null;

  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (
    error &&
    error.name !== "AuthSessionMissingError" &&
    error.status !== 401 &&
    error.status !== 403
  ) {
    throw new Error("Could not verify owner session");
  }
  if (!user) redirect("/login/?next=owner");

  const { data: owner, error: ownerError } = await client
    .from("owners")
    .select("id, display_name")
    .eq("user_id", user.id)
    .maybeSingle();
  if (ownerError) throw new Error("Could not load owner profile");
  return { client, owner, userId: user.id };
});
