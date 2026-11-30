import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { advanceBillingDate } from "@/lib/subscriptions/subscription-utils";
import { todayISO } from "@/lib/date";
import type {
  ConfirmSubscriptionPaymentInput,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "@/lib/schemas/subscription";
import type {
  BillingCycle,
  Subscription,
  SubscriptionPayment,
  SubscriptionStatus,
  SubscriptionWalletOption,
} from "@/types/subscription";
import type { CurrencyCode } from "@/types/transaction";

type SubscriptionRow = {
  id: string;
  user_id: string;
  name: string;
  currency: string;
  amount_minor: number;
  billing_cycle: string;
  custom_interval_days: number | null;
  next_billing_date: string;
  category_id: string | null;
  wallet_id: string | null;
  payment_method_id: string | null;
  status: string;
  is_archived: boolean;
  auto_remind: boolean;
  note: string;
  created_at: string;
  updated_at: string;
};

type SubscriptionPaymentRow = {
  id: string;
  subscription_id: string;
  transaction_id: string | null;
  currency: string;
  amount_minor: number;
  paid_at: string;
  billing_period_date: string | null;
  status: string;
  note: string;
  created_at: string;
};

function toSubscription(row: SubscriptionRow): Subscription {
  return {
    id: row.id,
    name: row.name,
    currency: row.currency as CurrencyCode,
    amountMinor: Number(row.amount_minor),
    billingCycle: row.billing_cycle as BillingCycle,
    customIntervalDays: row.custom_interval_days,
    nextBillingDate: row.next_billing_date,
    categoryId: row.category_id,
    walletId: row.wallet_id,
    paymentMethodId: row.payment_method_id,
    status: row.status as SubscriptionStatus,
    isArchived: Boolean(row.is_archived),
    autoRemind: Boolean(row.auto_remind),
    note: row.note ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toPayment(row: SubscriptionPaymentRow): SubscriptionPayment {
  return {
    id: row.id,
    subscriptionId: row.subscription_id,
    transactionId: row.transaction_id,
    currency: row.currency as CurrencyCode,
    amountMinor: Number(row.amount_minor),
    paidAt: row.paid_at,
    billingPeriodDate: row.billing_period_date,
    status: row.status as SubscriptionPayment["status"],
    note: row.note ?? "",
    createdAt: row.created_at,
  };
}

export function createSubscriptionRepository(supabase: SupabaseClient) {
  return {
    async findAll(userId: string): Promise<Subscription[]> {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", userId)
        .order("is_archived", { ascending: true })
        .order("next_billing_date", { ascending: true });
      if (error) throw error;
      return (data as SubscriptionRow[]).map(toSubscription);
    },

    async findWallets(userId: string): Promise<SubscriptionWalletOption[]> {
      const { data, error } = await supabase
        .from("wallets")
        .select("id, name, currency, type")
        .eq("user_id", userId)
        .eq("is_archived", false)
        .order("sort_order", { ascending: true });
      if (error) return [];
      return (data ?? []).map((w) => ({
        id: w.id,
        name: w.name,
        currency: w.currency as CurrencyCode,
        type: w.type,
      }));
    },

    async findById(id: string, userId: string): Promise<Subscription | null> {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data ? toSubscription(data as SubscriptionRow) : null;
    },

    async create(
      userId: string,
      input: CreateSubscriptionInput,
    ): Promise<Subscription> {
      const { data, error } = await supabase
        .from("subscriptions")
        .insert({
          user_id: userId,
          name: input.name,
          currency: input.currency,
          amount_minor: input.amountMinor,
          billing_cycle: input.billingCycle,
          custom_interval_days:
            input.billingCycle === "custom"
              ? (input.customIntervalDays ?? 30)
              : null,
          next_billing_date: input.nextBillingDate,
          category_id: input.categoryId ?? null,
          wallet_id: input.walletId ?? null,
          payment_method_id: input.paymentMethodId ?? null,
          status: input.status,
          auto_remind: input.autoRemind,
          note: input.note,
        })
        .select("*")
        .single();
      if (error) throw error;
      return toSubscription(data as SubscriptionRow);
    },

    async update(
      id: string,
      userId: string,
      input: UpdateSubscriptionInput,
    ): Promise<Subscription> {
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.currency !== undefined) patch.currency = input.currency;
      if (input.amountMinor !== undefined) patch.amount_minor = input.amountMinor;
      if (input.billingCycle !== undefined) {
        patch.billing_cycle = input.billingCycle;
        if (input.billingCycle !== "custom") {
          patch.custom_interval_days = null;
        }
      }
      if (input.customIntervalDays !== undefined) {
        patch.custom_interval_days = input.customIntervalDays;
      }
      if (input.nextBillingDate !== undefined) {
        patch.next_billing_date = input.nextBillingDate;
      }
      if ("categoryId" in input) patch.category_id = input.categoryId ?? null;
      if ("walletId" in input) patch.wallet_id = input.walletId ?? null;
      if ("paymentMethodId" in input) {
        patch.payment_method_id = input.paymentMethodId ?? null;
      }
      if (input.status !== undefined) patch.status = input.status;
      if (input.isArchived !== undefined) patch.is_archived = input.isArchived;
      if (input.autoRemind !== undefined) patch.auto_remind = input.autoRemind;
      if (input.note !== undefined) patch.note = input.note;

      const { data, error } = await supabase
        .from("subscriptions")
        .update(patch)
        .eq("id", id)
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) throw error;
      return toSubscription(data as SubscriptionRow);
    },

    async remove(id: string, userId: string): Promise<void> {
      const { error } = await supabase
        .from("subscriptions")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },

    async confirmPayment(
      id: string,
      userId: string,
      input: ConfirmSubscriptionPaymentInput,
    ): Promise<{
      subscription: Subscription;
      payment: SubscriptionPayment;
      transactionId: string;
    }> {
      const sub = await this.findById(id, userId);
      if (!sub) throw new Error("NOT_FOUND");
      if (sub.isArchived || sub.status === "cancelled") {
        throw new Error("SUBSCRIPTION_INACTIVE");
      }

      const billingPeriodDate = sub.nextBillingDate;
      const paidAt = input.paidAt ?? todayISO();
      const effectiveWalletId =
        input.walletId !== undefined ? input.walletId : sub.walletId;

      // 1. Guard against duplicate confirmation for the same billing period
      const { data: existingPayment, error: dupCheckError } = await supabase
        .from("subscription_payments")
        .select("id")
        .eq("subscription_id", sub.id)
        .eq("user_id", userId)
        .eq("billing_period_date", billingPeriodDate)
        .eq("status", "paid")
        .maybeSingle();

      if (dupCheckError) throw dupCheckError;
      if (existingPayment) {
        throw new Error("ALREADY_CONFIRMED");
      }

      // 2. Create actual expense transaction only now that payment is confirmed
      const { data: txRow, error: txError } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          kind: "expense",
          currency: sub.currency,
          amount_minor: sub.amountMinor,
          category_id: sub.categoryId,
          payment_method_id: sub.paymentMethodId,
          wallet_id: effectiveWalletId,
          note: (input.note ?? sub.note) || sub.name,
          date: paidAt,
        })
        .select("id")
        .single();

      if (txError) throw txError;

      // 3. Insert subscription payment record (unique index enforces concurrency safety)
      const { data: paymentRow, error: paymentError } = await supabase
        .from("subscription_payments")
        .insert({
          user_id: userId,
          subscription_id: sub.id,
          transaction_id: txRow.id,
          currency: sub.currency,
          amount_minor: sub.amountMinor,
          paid_at: paidAt,
          billing_period_date: billingPeriodDate,
          status: "paid",
          note: input.note ?? "",
        })
        .select("*")
        .single();

      if (paymentError) {
        // Roll back created transaction if unique constraint caught a concurrent confirmation
        await supabase
          .from("transactions")
          .delete()
          .eq("id", txRow.id)
          .eq("user_id", userId);

        if (paymentError.code === "23505") {
          throw new Error("ALREADY_CONFIRMED");
        }
        throw paymentError;
      }

      // 4. Advance next billing date to the upcoming cycle
      const nextDate = advanceBillingDate(
        billingPeriodDate,
        sub.billingCycle,
        sub.customIntervalDays,
      );
      const updatedSub = await this.update(sub.id, userId, {
        nextBillingDate: nextDate,
      });

      // 5. Update liquid wallet balance if linked to a wallet
      if (effectiveWalletId) {
        const { data: walletRow } = await supabase
          .from("wallets")
          .select("id, balance_minor, type")
          .eq("id", effectiveWalletId)
          .eq("user_id", userId)
          .maybeSingle();

        if (walletRow && walletRow.type !== "credit") {
          await supabase
            .from("wallets")
            .update({
              balance_minor: Number(walletRow.balance_minor) - sub.amountMinor,
            })
            .eq("id", effectiveWalletId)
            .eq("user_id", userId);
        }
      }

      return {
        subscription: updatedSub,
        payment: toPayment(paymentRow as SubscriptionPaymentRow),
        transactionId: txRow.id,
      };
    },
  };
}
