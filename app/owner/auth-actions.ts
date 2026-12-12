"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "../../components/owner-form";
import { ownerClient } from "../../src/lib/supabase-server";

export async function authenticate(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const client = await ownerClient();
  if (!client) return { error: "Backend not configured." };

  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Ilagay ang email at password." };

  if (form.get("mode") === "signup") {
    if (password.length < 8)
      return { error: "Gumamit ng hindi bababa sa 8 character sa password." };
    const requestOrigin = (await headers()).get("origin");
    const origin = process.env.SITE_URL || requestOrigin;
    if (!origin)
      return {
        error: "Hindi mahanap ang site URL para sa email confirmation.",
      };

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: new URL("/owner/confirm/", origin).href },
    });
    if (error)
      return {
        error:
          "Hindi nagawa ang account. Pakisuri ang email at password o subukan ulit mamaya.",
      };
    if (!data.session)
      return {
        notice:
          "Tingnan ang inbox para sa confirmation link, tapos mag-log in.",
      };
  } else {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error)
      return {
        error:
          "Hindi makapag-log in. Pakisuri ang email, password, at email confirmation.",
      };
  }
  redirect(form.get("next") === "admin" ? "/admin/" : "/owner/");
}

export async function signOut() {
  const client = await ownerClient();
  const { error } = (await client?.auth.signOut({ scope: "local" })) ?? {};
  if (error) throw new Error("Could not sign out");
  redirect("/owner/login/");
}
