import { createSupabaseClient } from "../../../src/lib/supabase";

export async function POST(request: Request) {
  const client = createSupabaseClient();
  if (!client) return new Response(null, { status: 503 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return new Response(null, { status: 415 });
  }

  const body = await request.json().catch(() => null);
  if (
    typeof body?.id !== "string" ||
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(body.id) ||
    !["messenger", "call", "sms", "view"].includes(body.channel)
  ) {
    return new Response(null, { status: 400 });
  }

  const { error } =
    body.channel === "view"
      ? await client.rpc("record_listing_view", { listing_id: body.id })
      : await client.rpc("record_contact_tap", {
          listing_id: body.id,
          channel: body.channel,
        });
  return new Response(null, { status: error ? 503 : 204 });
}
