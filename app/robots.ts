import type { MetadataRoute } from "next";
import { siteOrigin } from "../src/lib/site";
import { supabaseConfig } from "../src/lib/supabase";

export default function robots(): MetadataRoute.Robots {
  if (!supabaseConfig()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/owner/", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", siteOrigin()).href,
  };
}
