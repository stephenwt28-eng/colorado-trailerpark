import { createClient } from "@supabase/supabase-js";

// Supabase client for the public pages. No cookies, no login:
// it can only read what the database policies allow anyone to read.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
