import type { CurrencyCode, TransactionKind } from "@/types/transaction";

export type BudgetStatus = "healthy" | "normal" | "near_limit" | "exceeded";
export type BudgetStatusLabel = BudgetStatus | "unbudgeted";

export type Budget = {
  id: string;
  categoryId: string | null;
  name: string;
  amountMinor: number;
  currency: CurrencyCode;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
  updatedAt: string;
};

export type BudgetExpense = {
  kind: TransactionKind;
  currency: CurrencyCode;
  amountMinor: number;
  categoryId: string | null;
  date: string;
};

export type BudgetCategoryOption = {
  id: string;
  name: string;
  sortOrder: number;
};

export type BudgetCategorySummary = {
  categoryId: string | null;
  categoryName: string;
  budget: Budget | null;
  actualMinor: number;
  remainingMinor: number | null;
  percentUsed: number | null;
  status: BudgetStatusLabel;
};

export type BudgetOverview = {
  month: string;
  currency: CurrencyCode;
  totalBudget: Budget | null;
  totalSpentMinor: number;
  totalRemainingMinor: number | null;
  totalPercentUsed: number | null;
  status: BudgetStatusLabel;
  categorySummaries: BudgetCategorySummary[];
};
