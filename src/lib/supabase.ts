import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && key ? { url, key } : null;
}

export function createSupabaseClient() {
  const config = supabaseConfig();
  return config
    ? createClient<Database>(config.url, config.key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;
}

export const PHOTO_BUCKET = "house-photos";
