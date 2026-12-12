import { NextResponse } from "next/server";
import { ownerClient } from "../../../src/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const client = await ownerClient();
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/owner/", url));
  }
  return NextResponse.redirect(new URL("/owner/login/?error=confirm", url));
}
