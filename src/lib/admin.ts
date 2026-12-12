import { cache } from "react";
import { ownerClient } from "./supabase-server";

export const getAdminSession = cache(async () => {
  const client = await ownerClient();
  if (!client) return { status: "demo" } as const;
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (
    error &&
    error.name !== "AuthSessionMissingError" &&
    error.status !== 401 &&
    error.status !== 403
  )
    throw new Error("Could not verify admin session");
  if (!user) return { status: "signed-out" } as const;

  const { data, error: roleError } = await client
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError) throw new Error("Could not check admin role");
  if (data?.role !== "admin") return { status: "forbidden" } as const;
  return { status: "admin", client } as const;
});
