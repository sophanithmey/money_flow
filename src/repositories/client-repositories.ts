/** Client-side API fetch helpers — talk to Next.js route handlers. */
import type { ApiResponse } from "@/types/api";
import type {
  Category,
  PaymentMethod,
  Transaction,
  TransactionFilters,
  DailySummary,
  MonthlySummary,
} from "@/types/transaction";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
  CreateTransactionInput,
  UpdateTransactionInput,
} from "@/lib/schemas";

type PaginatedTransactions = {
  items: Transaction[];
  total: number;
  page: number;
  limit: number;
};

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const json: ApiResponse<T> = await res.json();
  if (!json.ok) throw new Error(json.error.message);
  return json.data;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export const categoryRepository = {
  list(kind?: "expense" | "income"): Promise<Category[]> {
    const params = kind ? `?kind=${kind}` : "";
    return apiFetch(`/api/categories${params}`);
  },
  getById(id: string): Promise<Category> {
    return apiFetch(`/api/categories/${id}`);
  },
  create(input: CreateCategoryInput): Promise<Category> {
    return apiFetch("/api/categories", { method: "POST", body: JSON.stringify(input) });
  },
  update(id: string, input: UpdateCategoryInput): Promise<Category> {
    return apiFetch(`/api/categories/${id}`, { method: "PATCH", body: JSON.stringify(input) });
  },
  delete(id: string): Promise<{ deleted: boolean }> {
    return apiFetch(`/api/categories/${id}`, { method: "DELETE" });
  },
};

// ─── Payment Methods ──────────────────────────────────────────────────────────

export const paymentMethodRepository = {
  list(): Promise<PaymentMethod[]> {
    return apiFetch("/api/payment-methods");
  },
  getById(id: string): Promise<PaymentMethod> {
    return apiFetch(`/api/payment-methods/${id}`);
  },
  create(input: CreatePaymentMethodInput): Promise<PaymentMethod> {
    return apiFetch("/api/payment-methods", { method: "POST", body: JSON.stringify(input) });
  },
  update(id: string, input: UpdatePaymentMethodInput): Promise<PaymentMethod> {
    return apiFetch(`/api/payment-methods/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  delete(id: string): Promise<{ deleted: boolean }> {
    return apiFetch(`/api/payment-methods/${id}`, { method: "DELETE" });
  },
};

// ─── Transactions ─────────────────────────────────────────────────────────────

function buildTransactionParams(filters: TransactionFilters): string {
  const params = new URLSearchParams();
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.paymentMethodId) params.set("paymentMethodId", filters.paymentMethodId);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.currency) params.set("currency", filters.currency);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const q = params.toString();
  return q ? `?${q}` : "";
}

export const transactionRepository = {
  list(filters: TransactionFilters = {}): Promise<PaginatedTransactions> {
    return apiFetch(`/api/transactions${buildTransactionParams(filters)}`);
  },
  getById(id: string): Promise<Transaction> {
    return apiFetch(`/api/transactions/${id}`);
  },
  create(input: CreateTransactionInput): Promise<Transaction> {
    return apiFetch("/api/transactions", { method: "POST", body: JSON.stringify(input) });
  },
  update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    return apiFetch(`/api/transactions/${id}`, { method: "PATCH", body: JSON.stringify(input) });
  },
  delete(id: string): Promise<{ deleted: boolean }> {
    return apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
  },
  getTodaySummary(): Promise<DailySummary[]> {
    return apiFetch("/api/transactions/summary/today");
  },
  getDailySummaries(dateFrom: string, dateTo: string): Promise<DailySummary[]> {
    return apiFetch(
      `/api/transactions/summary/daily?dateFrom=${dateFrom}&dateTo=${dateTo}`,
    );
  },
  getMonthlySummaries(year?: number): Promise<MonthlySummary[]> {
    const q = year ? `?year=${year}` : "";
    return apiFetch(`/api/transactions/summary/monthly${q}`);
  },
};
