import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  accountDestination,
  accountHref,
  accountQuery,
  signupRole,
} from "../../../lib/account";
import { getAccountRole } from "../../../src/lib/account";
import { ownerClient } from "../../../src/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = process.env.SITE_URL || url.origin;
  const code = url.searchParams.get("code");
  const query = accountQuery(url.searchParams);
  const client = await ownerClient();
  if (code && client) {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const store = await cookies();
      const preference = store.get("tuluyan-oauth-role")?.value;
      store.set("tuluyan-oauth-role", "", {
        path: "/owner/confirm/",
        maxAge: 0,
      });
      let role = await getAccountRole(client, data.user);
      if (
        preference &&
        role === "student" &&
        !data.user.user_metadata.account_role &&
        data.user.app_metadata.provider === "google"
      ) {
        const accountRole = signupRole(preference);
        const update = await client.auth.updateUser({
          data: { account_role: accountRole },
        });
        if (!update.error) role = accountRole;
      }
      return NextResponse.redirect(
        new URL(accountDestination(role, query), origin),
      );
    }
  }
  const failure = new URL(accountHref("/login/", query), origin);
  failure.searchParams.set("error", "confirm");
  return NextResponse.redirect(failure);
}
