import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv, getServerEnv } from "@/config/env";

/**
 * Privileged client (bypasses RLS). Server-only: the "server-only" import
 * makes the build fail if this file is ever bundled for the browser.
 * Use sparingly (admin jobs), never for normal user requests.
 */
export function createSupabaseAdminClient() {
  return createClient(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    getServerEnv().SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
