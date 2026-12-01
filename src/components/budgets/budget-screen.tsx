"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { useBudgetOverview, useDeleteBudget } from "@/hooks/use-budgets";
import { useCategories } from "@/hooks/use-categories";
import { SaveToast } from "@/components/entry/save-toast";
import type { Budget } from "@/types/budget";
import type { CurrencyCode } from "@/types/transaction";
import { BudgetCategoryList } from "./budget-category-list";
import { BudgetFormModal } from "./budget-form-modal";
import { BudgetOverviewCard } from "./budget-overview-card";
import { BudgetThresholdAlerts } from "./budget-threshold-alerts";

const CURRENCIES = ["USD", "KHR"] as const;

function getLocalMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function BudgetScreen() {
  const [month, setMonth] = useState(getLocalMonth);
  const currentMonth = getLocalMonth();
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [editing, setEditing] = useState<Budget | null>(null);
  const [newCategoryId, setNewCategoryId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);
  const { data: overview, isLoading, error } = useBudgetOverview(month, currency);
  const {
    data: categories = [],
    isLoading: categoriesLoading,
    error: categoriesError,
  } = useCategories("expense");
  const deleteBudget = useDeleteBudget();

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  function openCreate(categoryId: string | null = null) {
    setFeedback(null);
    setEditing(null);
    setNewCategoryId(categoryId);
    setFormOpen(true);
  }

  function openEdit(budget: Budget) {
    setFeedback(null);
    setEditing(budget);
    setNewCategoryId(null);
    setFormOpen(true);
  }

  async function handleDelete(budget: Budget) {
    if (deleteBudget.isPending) return;
    const label = budget.categoryId ? "category budget" : "monthly budget";
    if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) return;
    setFeedback(null);
    try {
      await deleteBudget.mutateAsync(budget.id);
      setFeedback({ message: "Budget deleted.", isError: false });
    } catch (deleteError) {
      setFeedback({
        message:
          deleteError instanceof Error
            ? deleteError.message
            : "Could not delete budget.",
        isError: true,
      });
    }
  }

  return (
    <div className="flex flex-col gap-4 pt-4 pb-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Budgets</h1>
          <p className="text-xs text-ink-soft">Plan monthly spending</p>
        </div>
        <button
          type="button"
          onClick={() => openCreate()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-chip bg-ink px-3.5 text-xs font-semibold text-white transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Add budget
        </button>
      </header>

      <SaveToast
        message={feedback?.message ?? null}
        variant={feedback?.isError ? "error" : "success"}
      />

      <section
        aria-label="Budget period and currency"
        className="flex items-center justify-between gap-3"
      >
        <div className="min-w-0 flex-1">
          <label htmlFor="budget-period" className="sr-only">
            Choose budget month
          </label>
          <input
            id="budget-period"
            type="month"
            min="2000-01"
            value={month}
            onChange={(event) => {
              if (event.target.value) setMonth(event.target.value);
            }}
            className="min-h-11 w-full rounded-2xl bg-surface px-3 text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div
          role="group"
          aria-label="Budget currency"
          className="flex shrink-0 rounded-chip bg-surface p-1"
        >
          {CURRENCIES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={currency === option}
              onClick={() => setCurrency(option)}
              className={`min-h-11 rounded-chip px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                currency === option ? "bg-ink text-white" : "text-ink-soft"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </section>

      {isLoading || categoriesLoading ? (
        <div className="flex flex-col gap-3" aria-label="Loading budgets">
          <div className="h-48 animate-pulse rounded-card bg-surface motion-reduce:animate-none" />
          <div className="h-28 animate-pulse rounded-card bg-surface motion-reduce:animate-none" />
          <span className="sr-only">Loading monthly budget details</span>
        </div>
      ) : error || categoriesError ? (
        <div role="alert" className="rounded-card bg-pastel-rose p-4 text-center">
          <p className="text-sm font-semibold text-ink">Could not load budgets</p>
          <p className="mt-1 text-xs text-ink-soft">
            {error instanceof Error
              ? error.message
              : categoriesError instanceof Error
                ? categoriesError.message
                : "Try again in a moment."}
          </p>
        </div>
      ) : overview ? (
        <>
          <BudgetThresholdAlerts
            overview={overview}
            currentMonth={currentMonth}
          />

          <BudgetOverviewCard
            overview={overview}
            onAdd={() => openCreate()}
            onEdit={openEdit}
            onDelete={handleDelete}
          />

          <BudgetCategoryList
            summaries={overview.categorySummaries}
            currency={currency}
            onAdd={openCreate}
            onEdit={openEdit}
            onDelete={handleDelete}
          />

          <Link
            href="/insights"
            className="flex min-h-12 items-center justify-between gap-3 rounded-card bg-surface px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <span className="text-xs leading-relaxed text-ink-soft">
              Budget remaining tracks expenses. Safe-to-Spend separately includes balances and commitments.
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-ink" aria-hidden="true" />
          </Link>
        </>
      ) : null}

      {formOpen && (
        <BudgetFormModal
          budget={editing}
          categories={categories}
          initialCategoryId={newCategoryId}
          defaultMonth={month}
          currency={currency}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            setFeedback({
              message: editing ? "Budget updated." : "Budget created.",
              isError: false,
            });
          }}
        />
      )}
      {deleteBudget.isPending && (
        <span className="sr-only" role="status">
          Deleting budget
        </span>
      )}
    </div>
  );
}
