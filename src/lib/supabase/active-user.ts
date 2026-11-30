"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";

/**
 * Returns the currently signed-in user's ID from the local Supabase session.
 * Uses getSession() so it works offline without requiring a network round-trip.
 */
export async function getActiveUserId(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}
