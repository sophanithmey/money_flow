"use client";

import { useEffect, useRef, useState } from "react";
import { useCreateBudget, useUpdateBudget } from "@/hooks/use-budgets";
import { parseBudgetAmount } from "@/lib/budgets/budget-format";
import type { Budget, BudgetCategoryOption } from "@/types/budget";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  budget: Budget | null;
  categories: BudgetCategoryOption[];
  initialCategoryId: string | null;
  defaultMonth: string;
  currency: CurrencyCode;
  onClose: () => void;
  onSaved: () => void;
};

function amountToInput(amountMinor: number, currency: CurrencyCode) {
  if (currency === "KHR") return String(amountMinor);
  return `${Math.floor(amountMinor / 100)}.${String(amountMinor % 100).padStart(2, "0")}`;
}

export function BudgetFormModal({
  budget,
  categories,
  initialCategoryId,
  defaultMonth,
  currency: initialCurrency,
  onClose,
  onSaved,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const createBudget = useCreateBudget();
  const updateBudget = useUpdateBudget();
  const [categoryId, setCategoryId] = useState(
    budget?.categoryId ?? initialCategoryId ?? "",
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    budget?.currency ?? initialCurrency,
  );
  const [month, setMonth] = useState(
    budget?.periodStart.slice(0, 7) ?? defaultMonth,
  );
  const [amount, setAmount] = useState(
    budget ? amountToInput(budget.amountMinor, budget.currency) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const isPending = createBudget.isPending || updateBudget.isPending;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const amountMinor = parseBudgetAmount(amount, currency);
    if (amountMinor === null) {
      setError(
        currency === "USD"
          ? "Enter a valid amount with up to 2 decimal places."
          : "Enter a valid whole-number amount.",
      );
      return;
    }

    const input = {
      categoryId: categoryId || null,
      amountMinor,
      currency,
      month,
    };

    try {
      if (budget) {
        await updateBudget.mutateAsync({ id: budget.id, input });
      } else {
        await createBudget.mutateAsync(input);
      }
      onSaved();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not save budget.",
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="budget-form-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose();
      }}
      className="fixed inset-0 z-50 m-0 flex h-dvh max-h-none w-full max-w-none items-end justify-center bg-transparent p-0 backdrop:bg-black/50 backdrop:backdrop-blur-sm sm:items-center sm:p-4"
    >
      <section className="max-h-[92dvh] w-full max-w-app overflow-y-auto rounded-t-3xl bg-white p-5 pb-safe-bottom sm:rounded-3xl sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="budget-form-title" className="text-lg font-bold text-ink">
              {budget ? "Edit budget" : "Add a budget"}
            </h2>
            <p className="mt-1 text-xs text-ink-soft">
              Set a monthly spending limit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex size-11 items-center justify-center rounded-full bg-surface text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
            aria-label="Close budget form"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="space-y-1.5">
            <label htmlFor="budget-category" className="text-xs font-semibold text-ink">
              Budget type
            </label>
            <select
              id="budget-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              disabled={isPending}
              className="min-h-12 w-full rounded-2xl bg-surface px-4 text-sm text-ink outline-none focus:ring-2 focus:ring-brand/20"
            >
              <option value="">Total monthly budget</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="budget-currency" className="text-xs font-semibold text-ink">
                Currency
              </label>
              <select
                id="budget-currency"
                value={currency}
                onChange={(event) => {
                  const nextCurrency = event.target.value;
                  if (nextCurrency === "USD" || nextCurrency === "KHR") {
                    setCurrency(nextCurrency);
                    setAmount("");
                  }
                }}
                disabled={isPending}
                className="min-h-12 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-brand/20"
              >
                <option value="USD">USD</option>
                <option value="KHR">KHR</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="budget-month" className="text-xs font-semibold text-ink">
                Month
              </label>
              <input
                id="budget-month"
                type="month"
                min="2000-01"
                required
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                disabled={isPending}
                className="min-h-12 w-full rounded-2xl bg-surface px-3 text-sm text-ink outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="budget-amount" className="text-xs font-semibold text-ink">
              Spending limit
            </label>
            <input
              id="budget-amount"
              required
              type="number"
              inputMode="decimal"
              min={currency === "USD" ? "0.01" : "1"}
              step={currency === "USD" ? "0.01" : "1"}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isPending}
              placeholder={currency === "USD" ? "0.00" : "0"}
              className="min-h-12 w-full rounded-2xl bg-surface px-4 text-lg font-bold text-ink outline-none placeholder:text-ink-faint focus:ring-2 focus:ring-brand/20"
            />
            <p className="text-[11px] text-ink-soft">
              {currency === "USD"
                ? "USD limits are saved in cents."
                : "KHR limits use whole riel."}
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-2xl bg-pastel-rose px-3.5 py-3 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-1 flex min-h-12 items-center justify-center rounded-chip bg-ink px-4 text-sm font-semibold text-white transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Saving…" : budget ? "Save changes" : "Create budget"}
          </button>
        </form>
      </section>
    </dialog>
  );
}
