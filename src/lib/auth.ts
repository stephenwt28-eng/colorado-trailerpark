import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Call this at the top of every admin page and every admin Server Action.
// It returns a Supabase client that acts as the signed-in manager.
export async function requireAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", claims.sub)
    .maybeSingle();
  if (!admin) redirect("/admin/login?error=not-admin");

  return { supabase, email: claims.email ?? "" };
}
