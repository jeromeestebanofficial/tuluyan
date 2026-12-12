import type { MetadataRoute } from "next";
import { siteOrigin } from "../src/lib/site";
import { createSupabaseClient } from "../src/lib/supabase";
import { readPages } from "../src/lib/rent-owner";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  const client = createSupabaseClient();
  const houses = client
    ? await readPages((from, to) =>
        client
          .from("houses")
          .select("slug")
          .eq("is_published", true)
          .eq("admin_hidden", false)
          .order("id")
          .range(from, to),
      )
    : [];
  return [
    "/",
    "/privacy/",
    "/terms/",
    ...houses.map(({ slug }) => `/listings/${encodeURIComponent(slug)}/`),
  ].map((path) => ({ url: new URL(path, origin).href }));
}
