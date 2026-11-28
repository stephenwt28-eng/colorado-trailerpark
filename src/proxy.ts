import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// Only the admin portal needs a login, so the proxy only runs there.
export const config = {
  matcher: ["/admin/:path*"],
};
