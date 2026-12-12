import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./src/lib/database.types";
import { supabaseConfig } from "./src/lib/supabase";

export async function proxy(request: NextRequest) {
  const config = supabaseConfig();
  let response = NextResponse.next({ request });
  if (!config) return response;

  if (
    !request.cookies
      .getAll()
      .some(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name))
  )
    return response;

  const client = createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet)
          request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet)
          response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers))
          response.headers.set(name, value);
      },
    },
  });
  await client.auth.getClaims();
  return response;
}

export const config = {
  matcher: [
    "/",
    "/favorites/:path*",
    "/login/:path*",
    "/signup/:path*",
    "/owner/:path*",
    "/admin/:path*",
    "/bookings/:path*",
    "/notifications/:path*",
    "/account/:path*",
    "/listings/:path*",
  ],
};
