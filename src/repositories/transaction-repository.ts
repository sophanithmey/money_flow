import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { TransactionRow, DailySummaryRow, MonthlySummaryRow } from "@/types/database";
import type {
  Transaction,
  DailySummary,
  MonthlySummary,
  TransactionFilters,
  CurrencyCode,
} from "@/types/transaction";
import type { CreateTransactionInput, UpdateTransactionInput } from "@/lib/schemas";

function toTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    clientId: row.client_id,
    kind: row.kind,
    currency: row.currency as CurrencyCode,
    amountMinor: row.amount_minor,
    categoryId: row.category_id,
    paymentMethodId: row.payment_method_id,
    note: row.note,
    date: row.date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDailySummary(row: DailySummaryRow): DailySummary {
  return {
    date: row.date,
    currency: row.currency as CurrencyCode,
    totalExpense: row.total_expense ?? 0,
    totalIncome: row.total_income ?? 0,
    transactionCount: Number(row.transaction_count),
  };
}

function toMonthlySummary(row: MonthlySummaryRow): MonthlySummary {
  return {
    month: row.month,
    currency: row.currency as CurrencyCode,
    totalExpense: row.total_expense ?? 0,
    totalIncome: row.total_income ?? 0,
    transactionCount: Number(row.transaction_count),
  };
}

export type PaginatedTransactions = {
  items: Transaction[];
  total: number;
  page: number;
  limit: number;
};

export function createTransactionRepository(supabase: SupabaseClient) {
  return {
    async findMany(userId: string, filters: TransactionFilters): Promise<PaginatedTransactions> {
      const page = filters.page ?? 1;
      const limit = filters.limit ?? 30;
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      let query = supabase
        .from("transactions")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false })
        .range(from, to);

      if (filters.kind) query = query.eq("kind", filters.kind);
      if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
      if (filters.paymentMethodId) query = query.eq("payment_method_id", filters.paymentMethodId);
      if (filters.dateFrom) query = query.gte("date", filters.dateFrom);
      if (filters.dateTo) query = query.lte("date", filters.dateTo);
      if (filters.currency) query = query.eq("currency", filters.currency);
      if (filters.search) {
        query = query.ilike("note", `%${filters.search}%`);
      }

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        items: (data as TransactionRow[]).map(toTransaction),
        total: count ?? 0,
        page,
        limit,
      };
    },

    async findById(id: string, userId: string): Promise<Transaction | null> {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .single();
      if (error) {
        if (error.code === "PGRST116") return null;
        throw error;
      }
      return toTransaction(data as TransactionRow);
    },

    async create(userId: string, input: CreateTransactionInput): Promise<Transaction> {
      if (input.clientId) {
        const { data: existing } = await supabase
          .from("transactions")
          .select("*")
          .eq("user_id", userId)
          .eq("client_id", input.clientId)
          .maybeSingle();
        if (existing) {
          return toTransaction(existing as TransactionRow);
        }
      }

      const { data, error } = await supabase
        .from("transactions")
        .insert({
          user_id: userId,
          client_id: input.clientId ?? null,
          kind: input.kind,
          currency: input.currency,
          amount_minor: input.amountMinor,
          category_id: input.categoryId,
          payment_method_id: input.paymentMethodId,
          note: input.note,
          date: input.date,
        })
        .select("*")
        .single();

      if (error) {
        // Handle concurrent duplicate client_id race condition gracefully
        if (error.code === "23505" && input.clientId) {
          const { data: existing } = await supabase
            .from("transactions")
            .select("*")
            .eq("user_id", userId)
            .eq("client_id", input.clientId)
            .single();
          if (existing) return toTransaction(existing as TransactionRow);
        }
        throw error;
      }
      return toTransaction(data as TransactionRow);
    },

    async update(
      id: string,
      userId: string,
      input: UpdateTransactionInput,
    ): Promise<Transaction> {
      const patch: Record<string, unknown> = {};
      if (input.kind !== undefined) patch.kind = input.kind;
      if (input.currency !== undefined) patch.currency = input.currency;
      if (input.amountMinor !== undefined) patch.amount_minor = input.amountMinor;
      if ("categoryId" in input) patch.category_id = input.categoryId;
      if ("paymentMethodId" in input) patch.payment_method_id = input.paymentMethodId;
      if (input.note !== undefined) patch.note = input.note;
      if (input.date !== undefined) patch.date = input.date;

      const { data, error } = await supabase
        .from("transactions")
        .update(patch)
        .eq("id", id)
        .eq("user_id", userId)
        .select("*")
        .single();
      if (error) throw error;
      return toTransaction(data as TransactionRow);
    },

    async delete(id: string, userId: string): Promise<void> {
      const { error } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
      if (error) throw error;
    },

    async getDailySummaries(
      userId: string,
      dateFrom: string,
      dateTo: string,
    ): Promise<DailySummary[]> {
      const { data, error } = await supabase
        .from("transactions_daily_summary")
        .select("*")
        .eq("user_id", userId)
        .gte("date", dateFrom)
        .lte("date", dateTo)
        .order("date", { ascending: false });
      if (error) throw error;
      return (data as DailySummaryRow[]).map(toDailySummary);
    },

    async getMonthlySummaries(userId: string, year?: number): Promise<MonthlySummary[]> {
      let query = supabase
        .from("transactions_monthly_summary")
        .select("*")
        .eq("user_id", userId)
        .order("month", { ascending: false });

      if (year) {
        query = query
          .gte("month", `${year}-01-01`)
          .lte("month", `${year}-12-31`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data as MonthlySummaryRow[]).map(toMonthlySummary);
    },

    async getTodaySummary(userId: string, today: string): Promise<DailySummary[]> {
      const { data, error } = await supabase
        .from("transactions_daily_summary")
        .select("*")
        .eq("user_id", userId)
        .eq("date", today);
      if (error) throw error;
      return (data as DailySummaryRow[]).map(toDailySummary);
    },
  };
}

export type TransactionRepository = ReturnType<typeof createTransactionRepository>;
