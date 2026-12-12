"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "../../components/owner-form";
import {
  accountDestination,
  accountHref,
  accountQuery,
  signupRole,
} from "../../lib/account";
import { getAccountRole } from "../../src/lib/account";
import { ownerClient } from "../../src/lib/supabase-server";

async function callbackUrl(form: FormData) {
  const origin = process.env.SITE_URL || (await headers()).get("origin");
  return origin
    ? new URL(accountHref("/owner/confirm/", accountQuery(form)), origin)
    : null;
}

export async function authenticate(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const client = await ownerClient();
  if (!client) return { error: "Backend not configured." };

  const query = accountQuery(form);
  const signup = form.get("mode") === "signup";
  const role = signupRole(form.get("role"));
  if (form.get("provider") === "google") {
    const callback = await callbackUrl(form);
    if (!callback)
      return { error: "Hindi mahanap ang site URL para sa confirmation." };
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.href },
    });
    if (error || !data.url)
      return { error: "Hindi makapag-log in gamit ang Google." };

    const store = await cookies();
    store.set("tuluyan-oauth-role", signup ? role : "student", {
      httpOnly: true,
      sameSite: "lax",
      secure: callback.protocol === "https:",
      path: "/owner/confirm/",
      maxAge: 600,
    });
    redirect(data.url);
  }

  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Ilagay ang email at password." };

  if (signup) {
    if (password.length < 8)
      return { error: "Gumamit ng hindi bababa sa 8 character sa password." };
    const callback = await callbackUrl(form);
    if (!callback)
      return {
        error: "Hindi mahanap ang site URL para sa email confirmation.",
      };
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: callback.href, data: { account_role: role } },
    });
    if (error)
      return {
        error:
          "Hindi nagawa ang account. Pakisuri ang email at password o subukan ulit mamaya.",
      };
    if (!data.session || !data.user)
      return {
        notice:
          "Tingnan ang inbox para sa confirmation link, tapos mag-log in.",
      };
    redirect(
      accountDestination(await getAccountRole(client, data.user), query),
    );
  }

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error)
    return {
      error:
        "Hindi makapag-log in. Pakisuri ang email, password, at email confirmation.",
    };
  redirect(accountDestination(await getAccountRole(client, data.user), query));
}

export async function signOut() {
  const client = await ownerClient();
  const { error } = (await client?.auth.signOut({ scope: "local" })) ?? {};
  if (error) throw new Error("Could not sign out");
  redirect("/login/");
}
