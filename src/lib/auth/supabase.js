import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { requireEnv } from "../env";

// Both use the publishable key, so the database's own rules always apply.
const project = () => [
  requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
  requireEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
];

// Keeps the login in cookies that only our server can read.
export function cookieClient(cookieStore) {
  return createServerClient(...project(), {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
    cookies: cookieStore,
  });
}

// For the logged-in person. Make a new one for every request.
export async function personClient() {
  const store = await cookies();
  return cookieClient({
    getAll: () => store.getAll(),
    setAll(changed) {
      try {
        changed.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // Pages cannot write cookies. src/proxy.js does it for them.
      }
    },
  });
}

// For sign-up and email links. Remembers nothing after the request.
export const guestClient = () =>
  createClient(...project(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
