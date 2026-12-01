import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Budget, BudgetCategoryOption, BudgetExpense } from "@/types/budget";
import type { CurrencyCode } from "@/types/transaction";
import type { CreateBudgetInput, UpdateBudgetInput } from "@/lib/schemas/budget";

type BudgetRow = {
  id: string;
  category_id: string | null;
  name: string;
  amount_minor: number | string;
  currency: CurrencyCode;
  period_start: string;
  period_end: string;
  created_at: string;
  updated_at: string;
};

type ExpenseRow = {
  kind: "expense" | "income";
  currency: CurrencyCode;
  amount_minor: number | string;
  category_id: string | null;
  date: string;
};

function toBudget(row: BudgetRow): Budget {
  const amountMinor = Number(row.amount_minor);
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    throw new Error("Budget amount is outside the supported integer range.");
  }
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    amountMinor,
    currency: row.currency,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toExpense(row: ExpenseRow): BudgetExpense {
  const amountMinor = Number(row.amount_minor);
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    throw new Error("Expense amount is outside the supported integer range.");
  }
  return {
    kind: row.kind,
    currency: row.currency,
    amountMinor,
    categoryId: row.category_id,
    date: row.date,
  };
}

function period(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const periodStart = `${month}-01`;
  const periodEnd = new Date(Date.UTC(year, monthNumber, 0))
    .toISOString()
    .slice(0, 10);
  return { periodStart, periodEnd };
}

function getName(input: CreateBudgetInput | UpdateBudgetInput) {
  return input.name?.trim();
}

export function createBudgetRepository(supabase: SupabaseClient) {
  return {
    async list(userId: string, month: string, currency: CurrencyCode) {
      const { periodStart } = period(month);
      const { data, error } = await supabase
        .from("budgets")
        .select("id, category_id, name, amount_minor, currency, period_start, period_end, created_at, updated_at")
        .eq("user_id", userId)
        .is("household_id", null)
        .eq("currency", currency)
        .eq("period_start", periodStart)
        .order("category_id", { ascending: true });
      if (error) throw error;
      return ((data ?? []) as BudgetRow[]).map(toBudget);
    },

    async getById(userId: string, id: string) {
      const { data, error } = await supabase
        .from("budgets")
        .select("id, category_id, name, amount_minor, currency, period_start, period_end, created_at, updated_at")
        .eq("user_id", userId)
        .is("household_id", null)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ? toBudget(data as BudgetRow) : null;
    },

    async getCategories(userId: string): Promise<BudgetCategoryOption[]> {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, sort_order")
        .eq("user_id", userId)
        .eq("kind", "expense")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((category) => ({
        id: category.id,
        name: category.name,
        sortOrder: category.sort_order,
      }));
    },

    async getExpenses(
      userId: string,
      currency: CurrencyCode,
      periodStart: string,
      periodEnd: string,
    ): Promise<BudgetExpense[]> {
      const expenses: BudgetExpense[] = [];
      const pageSize = 1000;

      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await supabase
          .from("transactions")
          .select("kind, currency, amount_minor, category_id, date")
          .eq("user_id", userId)
          .eq("kind", "expense")
          .eq("currency", currency)
          .gte("date", periodStart)
          .lte("date", periodEnd)
          .order("date", { ascending: true })
          .order("id", { ascending: true })
          .range(offset, offset + pageSize - 1);
        if (error) throw error;
        const rows = (data ?? []) as ExpenseRow[];
        expenses.push(...rows.map(toExpense));
        if (rows.length < pageSize) return expenses;
      }
    },

    async create(userId: string, input: CreateBudgetInput) {
      const { periodStart, periodEnd } = period(input.month);
      const { data, error } = await supabase
        .from("budgets")
        .insert({
          user_id: userId,
          household_id: null,
          category_id: input.categoryId,
          name: getName(input) ?? "Monthly budget",
          amount_minor: input.amountMinor,
          currency: input.currency,
          period_start: periodStart,
          period_end: periodEnd,
        })
        .select("id, category_id, name, amount_minor, currency, period_start, period_end, created_at, updated_at")
        .single();
      if (error) throw error;
      return toBudget(data as BudgetRow);
    },

    async update(
      userId: string,
      id: string,
      input: UpdateBudgetInput,
      current: Budget,
    ) {
      const patch: Record<string, string | number | null> = {};
      if (input.categoryId !== undefined) patch.category_id = input.categoryId;
      if (input.name !== undefined) patch.name = getName(input)!;
      if (input.amountMinor !== undefined) patch.amount_minor = input.amountMinor;
      if (input.currency !== undefined) patch.currency = input.currency;
      if (input.month !== undefined) {
        const dates = period(input.month);
        patch.period_start = dates.periodStart;
        patch.period_end = dates.periodEnd;
      }
      if (input.categoryId === null && input.name === undefined) {
        patch.name = "Monthly budget";
      } else if (input.categoryId && input.name === undefined) {
        patch.name = current.name;
      }

      const { data, error } = await supabase
        .from("budgets")
        .update(patch)
        .eq("user_id", userId)
        .is("household_id", null)
        .eq("id", id)
        .select("id, category_id, name, amount_minor, currency, period_start, period_end, created_at, updated_at")
        .single();
      if (error) throw error;
      return toBudget(data as BudgetRow);
    },

    async remove(userId: string, id: string) {
      const { error } = await supabase
        .from("budgets")
        .delete()
        .eq("user_id", userId)
        .is("household_id", null)
        .eq("id", id);
      if (error) throw error;
    },
  };
}

export type BudgetRepository = ReturnType<typeof createBudgetRepository>;
