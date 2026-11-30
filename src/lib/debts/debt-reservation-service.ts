
import type { SupabaseClient } from "@supabase/supabase-js";

export async function getReservedDebtRepayments(
  supabase: SupabaseClient,
) {
  const { data, error } = await supabase
    .from("debt_reserved_repayments")
    .select("currency, reserved_amount_minor");

  if (error) throw error;

  return {
    USD: data
      ?.filter((item) => item.currency === "USD")
      .reduce((sum, item) => sum + Number(item.reserved_amount_minor), 0) ?? 0,
    KHR: data
      ?.filter((item) => item.currency === "KHR")
      .reduce((sum, item) => sum + Number(item.reserved_amount_minor), 0) ?? 0,
  };
}
