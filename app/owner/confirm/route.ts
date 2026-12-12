import { bookingReturnPath } from "../../../lib/booking";
import { NextResponse } from "next/server";
import { ownerClient } from "../../../src/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const client = await ownerClient();
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      const { searchParams } = url;
      const next =
        searchParams.get("next") === "bookings"
          ? bookingReturnPath(
              searchParams.get("listing"),
              searchParams.get("room"),
              searchParams.get("bed"),
            )
          : "/owner/";
      return NextResponse.redirect(new URL(next, url));
    }
  }
  return NextResponse.redirect(new URL("/owner/login/?error=confirm", url));
}
