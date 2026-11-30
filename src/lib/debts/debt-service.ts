
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Debt } from "./debt-types";

export async function getDebts(
  supabase: SupabaseClient,
  direction?: "borrowed" | "lent",
) {
  let query = supabase
    .from("debt_balances")
    .select("*")
    .neq("computed_status", "cancelled")
    .order("created_at", { ascending: false });

  if (direction) {
    query = query.eq("direction", direction);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []) as Debt[];
}

export async function getDebtById(
  supabase: SupabaseClient,
  id: string,
) {
  const { data, error } = await supabase
    .from("debt_balances")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data as Debt;
}

export async function getRepayments(
  supabase: SupabaseClient,
  debtId: string,
) {
  const { data, error } = await supabase
    .from("debt_payments")
    .select(`
      id,
      debt_id,
      transaction_id,
      amount_minor,
      currency,
      payment_date,
      note,
      created_at
    `)
    .eq("debt_id", debtId)
    .order("payment_date", { ascending: false });

  if (error) throw error;

  return data ?? [];
}


export async function createDebt(
  supabase: SupabaseClient,
  userId: string,
  input: {
    personName: string;
    direction: "borrowed" | "lent";
    amountMinor: number;
    currency: "USD" | "KHR";
    dueDate?: string | null;
    interestRate?: number | null;
    note?: string;
  },
) {
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0) {
    throw new Error("Invalid debt amount");
  }

  const { data, error } = await supabase
    .from("debts")
    .insert({
      user_id: userId,
      counterparty_name: input.personName.trim(),
      counterparty_contact: null,
      direction: input.direction,
      principal_minor: input.amountMinor,
      remaining_minor: input.amountMinor,
      currency: input.currency,
      due_date: input.dueDate || null,
      note: input.note ?? "",
    })
    .select("id")
    .single();

  if (error) {
    console.error("[CREATE_DEBT_ERROR]", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(`Unable to create debt: ${error.message}`);
  }

  return data;
}
