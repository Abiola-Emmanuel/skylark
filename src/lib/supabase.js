import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "./env";

// Uses the secret key, which passes every database rule. Never send what it reads straight to a page.
export function supabaseAdmin() {
  return createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
