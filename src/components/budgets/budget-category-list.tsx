"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import type { Budget, BudgetCategorySummary } from "@/types/budget";
import { BudgetStatusBadge } from "./budget-status-badge";

type Props = {
  summaries: BudgetCategorySummary[];
  currency: "USD" | "KHR";
  onAdd: (categoryId: string | null) => void;
  onEdit: (budget: Budget) => void;
  onDelete: (budget: Budget) => void;
};

export function BudgetCategoryList({
  summaries,
  currency,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  return (
    <section aria-labelledby="category-budgets-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="category-budgets-title" className="text-sm font-bold text-ink">
            Category spending
          </h2>
          <p className="text-xs text-ink-soft">
            Actual spending against each category limit
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAdd(null)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="Add category budget"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      {summaries.length === 0 ? (
        <div className="rounded-card bg-surface px-4 py-8 text-center">
          <p className="text-sm font-semibold text-ink">No spending yet</p>
          <p className="mt-1 text-xs text-ink-soft">
            Add a category limit or record expenses to see the breakdown.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {summaries.map((summary) => {
            const progress = Math.min(100, summary.percentUsed ?? 0);
            const budget = summary.budget;
            return (
              <li
                key={summary.categoryId ?? "uncategorized"}
                className="rounded-card bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {summary.categoryName}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {budget
                        ? `${formatCurrency(summary.actualMinor, currency)} of ${formatCurrency(budget.amountMinor, currency)}`
                        : `${formatCurrency(summary.actualMinor, currency)} spent · no limit`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {budget ? (
                      <>
                        <BudgetStatusBadge status={summary.status} />
                        <button
                          type="button"
                          aria-label={`Edit ${summary.categoryName} budget`}
                          onClick={() => onEdit(budget)}
                          className="flex size-11 items-center justify-center rounded-full bg-white text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${summary.categoryName} budget`}
                          onClick={() => onDelete(budget)}
                          className="flex size-11 items-center justify-center rounded-full bg-white text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </>
                    ) : summary.categoryId ? (
                      <button
                        type="button"
                        onClick={() => onAdd(summary.categoryId)}
                        aria-label={`Add ${summary.categoryName} budget`}
                        className="flex size-11 items-center justify-center rounded-full bg-white text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {budget && (
                  <div className="mt-3">
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-white"
                      role="progressbar"
                      aria-label={`${summary.categoryName} budget used`}
                      aria-valuenow={Math.round(progress)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className={`h-full rounded-full ${
                          summary.status === "exceeded"
                            ? "bg-red-600"
                            : summary.status === "near_limit"
                              ? "bg-amber-500"
                              : "bg-brand"
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
