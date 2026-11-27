import { ok, fail, handleError } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

export const dynamic = "force-dynamic";

/** Ensures the authenticated user has default categories and payment methods seeded. */
export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return fail("unauthorized", "Authentication required", 401);
    }

    const [{ count: catCount }, { count: pmCount }] = await Promise.all([
      supabase.from("categories").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase
        .from("payment_methods")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    if ((catCount ?? 0) === 0 && (pmCount ?? 0) === 0) {
      const admin = createSupabaseAdminClient();
      const { error: seedError } = await admin.rpc("seed_default_data", {
        p_user_id: user.id,
      });
      if (seedError) throw seedError;
      return ok({ seeded: true });
    }

    return ok({ seeded: false });
  } catch (error) {
    return handleError(error);
  }
}
