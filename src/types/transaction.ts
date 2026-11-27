export type TransactionKind = "expense" | "income";
export type CurrencyCode = "USD" | "KHR";

export type SyncStatus = "pending" | "syncing" | "synced" | "failed";

export type Transaction = {
  id: string;
  clientId?: string | null;
  kind: TransactionKind;
  currency: CurrencyCode;
  /** USD in cents, KHR in whole riel. */
  amountMinor: number;
  categoryId: string | null;
  paymentMethodId: string | null;
  note: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  createdAt: string;
  updatedAt: string;
  syncStatus?: SyncStatus;
  syncError?: string;
};

export type TransactionDraft = Omit<Transaction, "id" | "createdAt" | "updatedAt">;

export type Category = {
  id: string;
  name: string;
  kind: TransactionKind;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
};

export type PaymentMethod = {
  id: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
};

export type DailySummary = {
  date: string;
  currency: CurrencyCode;
  totalExpense: number;
  totalIncome: number;
  transactionCount: number;
};

export type MonthlySummary = {
  month: string; // YYYY-MM-01
  currency: CurrencyCode;
  totalExpense: number;
  totalIncome: number;
  transactionCount: number;
};

export type TransactionFilters = {
  kind?: TransactionKind;
  categoryId?: string;
  paymentMethodId?: string;
  dateFrom?: string;
  dateTo?: string;
  currency?: CurrencyCode;
  search?: string;
  page?: number;
  limit?: number;
};
