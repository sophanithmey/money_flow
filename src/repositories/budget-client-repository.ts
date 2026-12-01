"use client";

import type { ApiResponse } from "@/types/api";
import type { Budget, BudgetOverview } from "@/types/budget";
import type {
  CreateBudgetInput,
  UpdateBudgetInput,
} from "@/lib/schemas/budget";
import type { CurrencyCode } from "@/types/transaction";

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const result: ApiResponse<T> = await response.json();
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}

export const budgetClientRepository = {
  getOverview(month: string, currency: CurrencyCode) {
    const query = new URLSearchParams({ month, currency });
    return apiFetch<BudgetOverview>(`/api/budgets?${query}`);
  },

  create(input: CreateBudgetInput) {
    return apiFetch<Budget>("/api/budgets", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  getById(id: string) {
    return apiFetch<Budget>(`/api/budgets/${id}`);
  },

  update(id: string, input: UpdateBudgetInput) {
    return apiFetch<Budget>(`/api/budgets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  remove(id: string) {
    return apiFetch<{ deleted: boolean }>(`/api/budgets/${id}`, {
      method: "DELETE",
    });
  },
};
