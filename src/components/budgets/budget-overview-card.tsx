"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import { BudgetStatusBadge } from "./budget-status-badge";
import type { Budget, BudgetOverview } from "@/types/budget";

type Props = {
  overview: BudgetOverview;
  onAdd: () => void;
  onEdit: (budget: Budget) => void;
  onDelete: (budget: Budget) => void;
};

export function BudgetOverviewCard({
  overview,
  onAdd,
  onEdit,
  onDelete,
}: Props) {
  const { totalBudget, totalSpentMinor, totalRemainingMinor, totalPercentUsed } =
    overview;
  const progress = Math.min(100, totalPercentUsed ?? 0);

  return (
    <section className="rounded-card bg-pastel-lavender p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-soft">Monthly spending</p>
          {totalBudget ? (
            <p className="mt-1 break-words text-2xl font-bold text-ink">
              {formatCurrency(totalBudget.amountMinor, overview.currency)}
            </p>
          ) : (
            <p className="mt-1 text-lg font-bold text-ink">No monthly limit</p>
          )}
        </div>
        {totalBudget ? (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onEdit(totalBudget)}
              aria-label="Edit monthly budget"
              className="flex size-11 items-center justify-center rounded-full bg-white/70 text-ink-soft transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(totalBudget)}
              aria-label="Delete monthly budget"
              className="flex size-11 items-center justify-center rounded-full bg-white/70 text-ink-soft transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-chip bg-ink px-3.5 text-xs font-semibold text-white transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Set limit
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-[11px] text-ink-soft">Spent</p>
          <p className="mt-1 break-words text-sm font-bold text-ink">
            {formatCurrency(totalSpentMinor, overview.currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white/70 p-3">
          <p className="text-[11px] text-ink-soft">
            {totalRemainingMinor === null
              ? "Budget remaining"
              : totalRemainingMinor < 0
                ? "Over budget"
                : "Remaining"}
          </p>
          <p
            className={`mt-1 break-words text-sm font-bold ${
              totalRemainingMinor !== null && totalRemainingMinor < 0
                ? "text-red-700"
                : "text-ink"
            }`}
          >
            {totalRemainingMinor === null
              ? "Set a limit to track"
              : formatCurrency(totalRemainingMinor, overview.currency)}
          </p>
        </div>
      </div>

      {totalBudget && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <BudgetStatusBadge status={overview.status} />
            <span className="text-xs font-bold tabular-nums text-ink">
              {Math.round(totalPercentUsed ?? 0)}% used
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-white/80"
            role="progressbar"
            aria-label="Monthly budget used"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full ${
                overview.status === "exceeded"
                  ? "bg-red-600"
                  : overview.status === "near_limit"
                    ? "bg-amber-500"
                    : "bg-brand"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
