import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { calculateSafeToSpend } from "@/services/safe-to-spend-calculator";
import type { CurrencyCode } from "@/types/transaction";
import type {
  SafeToSpendCommitment,
  SafeToSpendCommitmentPayment,
  SafeToSpendDebt,
  SafeToSpendResult,
  SafeToSpendWallet,
  SavingsReserveConfig,
  WalletType,
} from "@/types/safe-to-spend";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("Could not find the table"))
  );
}

async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("UNAUTHORIZED");
  return { supabase, user };
}

export const safeToSpendService = {
  async getForUser(currency: CurrencyCode): Promise<SafeToSpendResult> {
    const { supabase, user } = await requireUser();

    const [walletsRes, subsRes, subPaymentsRes, debtsRes, reservesRes] =
      await Promise.all([
        supabase
          .from("wallets")
          .select("id, name, type, currency, balance_minor, is_archived")
          .eq("user_id", user.id)
          .eq("currency", currency),
        supabase
          .from("subscriptions")
          .select("id, name, currency, amount_minor, next_billing_date, status, is_archived")
          .eq("user_id", user.id)
          .eq("currency", currency)
          .eq("status", "active"),
        supabase
          .from("subscription_payments")
          .select("subscription_id, paid_at, status, transaction_id")
          .eq("user_id", user.id)
          .eq("currency", currency)
          .eq("status", "paid"),
        supabase
          .from("debts")
          .select("id, direction, counterparty_name, currency, remaining_minor, due_date, status")
          .eq("user_id", user.id)
          .eq("currency", currency)
          .in("status", ["open", "partial"]),
        supabase
          .from("savings_reserves")
          .select("currency, planned_savings_minor, emergency_buffer_minor")
          .eq("user_id", user.id)
          .eq("currency", currency)
          .maybeSingle(),
      ]);

    const wallets: SafeToSpendWallet[] = isMissingTableError(walletsRes.error)
      ? []
      : (walletsRes.data ?? []).map((w) => ({
          id: w.id,
          name: w.name,
          type: w.type as WalletType,
          currency: w.currency as CurrencyCode,
          balanceMinor: Number(w.balance_minor),
          isArchived: Boolean(w.is_archived),
          isCreditLimit: w.type === "credit",
        }));

    if (walletsRes.error && !isMissingTableError(walletsRes.error)) {
      throw walletsRes.error;
    }

    const commitments: SafeToSpendCommitment[] = isMissingTableError(subsRes.error)
      ? []
      : (subsRes.data ?? [])
          .filter((s) => !s.is_archived)
          .map((s) => ({
            id: s.id,
            name: s.name,
            currency: s.currency as CurrencyCode,
            amountMinor: Number(s.amount_minor),
            nextBillingDate: s.next_billing_date,
            status: s.status as SafeToSpendCommitment["status"],
          }));

    const commitmentPayments: SafeToSpendCommitmentPayment[] = isMissingTableError(
      subPaymentsRes.error,
    )
      ? []
      : (subPaymentsRes.data ?? []).map((p) => ({
          subscriptionId: p.subscription_id,
          paidAt: p.paid_at,
          status: p.status as SafeToSpendCommitmentPayment["status"],
          transactionId: p.transaction_id,
        }));

    const debts: SafeToSpendDebt[] = isMissingTableError(debtsRes.error)
      ? []
      : (debtsRes.data ?? []).map((d) => ({
          id: d.id,
          direction: d.direction as SafeToSpendDebt["direction"],
          counterpartyName: d.counterparty_name,
          currency: d.currency as CurrencyCode,
          remainingMinor: Number(d.remaining_minor),
          dueDate: d.due_date,
          status: d.status as SafeToSpendDebt["status"],
        }));

    const reserves: SavingsReserveConfig | null =
      isMissingTableError(reservesRes.error) || !reservesRes.data
        ? null
        : {
            currency: reservesRes.data.currency as CurrencyCode,
            plannedSavingsMinor: Number(reservesRes.data.planned_savings_minor),
            emergencyBufferMinor: Number(reservesRes.data.emergency_buffer_minor),
          };

    return calculateSafeToSpend({
      currency,
      wallets,
      commitments,
      commitmentPayments,
      debts,
      reserves,
    });
  },

  async upsertReserves(input: SavingsReserveConfig): Promise<SafeToSpendResult> {
    const { supabase, user } = await requireUser();

    const { error } = await supabase.from("savings_reserves").upsert(
      {
        user_id: user.id,
        currency: input.currency,
        planned_savings_minor: input.plannedSavingsMinor,
        emergency_buffer_minor: input.emergencyBufferMinor,
      },
      { onConflict: "user_id,currency" },
    );

    if (error) throw error;
    return this.getForUser(input.currency);
  },
};
