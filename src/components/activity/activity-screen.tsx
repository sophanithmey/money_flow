"use client";

import { useState, useCallback, useMemo } from "react";
import { Search, SlidersHorizontal, Trash2, Pencil } from "lucide-react";
import { useTransactions, useDeleteTransaction, useDailySummaries } from "@/hooks/use-transactions";
import { useCategories } from "@/hooks/use-categories";
import { usePaymentMethods } from "@/hooks/use-payment-methods";
import { useUnsyncedTransactions } from "@/hooks/use-offline-sync";
import { syncOutbox } from "@/lib/offline-sync";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/format-currency";
import { iconMap } from "@/lib/icon-map";
import { cn } from "@/lib/cn";
import type { TransactionFilters, TransactionKind, CurrencyCode } from "@/types/transaction";
import type { Transaction } from "@/types/transaction";
import { EditTransactionModal } from "./edit-transaction-modal";

function getMonthRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
  return { dateFrom: `${y}-${m}-01`, dateTo: `${y}-${m}-${lastDay}` };
}

export function ActivityScreen() {
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const activeFilters: TransactionFilters = {
    ...filters,
    search: search || undefined,
    limit: 50,
  };

  const queryClient = useQueryClient();
  const { data, isLoading } = useTransactions(activeFilters);
  const unsynced = useUnsyncedTransactions();
  const { data: categories = [] } = useCategories();
  const { data: paymentMethods = [] } = usePaymentMethods();
  const deleteTx = useDeleteTransaction();

  const { dateFrom, dateTo } = getMonthRange();
  const { data: dailySummaries = [] } = useDailySummaries(dateFrom, dateTo);

  // Monthly totals
  const monthlyTotals = dailySummaries.reduce(
    (acc, s) => {
      acc.expense += s.totalExpense;
      acc.income += s.totalIncome;
      return acc;
    },
    { expense: 0, income: 0 },
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm("Delete this transaction?")) return;
      await deleteTx.mutateAsync(id);
    },
    [deleteTx],
  );

  const transactions = useMemo(() => {
    const serverItems = data?.items ?? [];
    const serverClientIds = new Set(
      serverItems.map((t) => t.clientId).filter(Boolean),
    );
    const matchingUnsynced = unsynced.filter((t) => {
      if (t.clientId && serverClientIds.has(t.clientId)) return false;
      if (filters.kind && t.kind !== filters.kind) return false;
      if (filters.currency && t.currency !== filters.currency) return false;
      if (filters.categoryId && t.categoryId !== filters.categoryId) return false;
      if (filters.paymentMethodId && t.paymentMethodId !== filters.paymentMethodId)
        return false;
      if (filters.dateFrom && t.date < filters.dateFrom) return false;
      if (filters.dateTo && t.date > filters.dateTo) return false;
      if (search && !t.note.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return [...matchingUnsynced, ...serverItems];
  }, [data?.items, unsynced, filters, search]);

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const paymentMap = Object.fromEntries(paymentMethods.map((p) => [p.id, p]));

  return (
    <div className="flex flex-col gap-4">
      {/* Monthly summary banner */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-card bg-pastel-mint p-4">
          <p className="text-xs text-ink-soft">Income (this month)</p>
          <p className="mt-1 text-lg font-bold text-ink">
            {formatCurrency(monthlyTotals.income, "USD")}
          </p>
        </div>
        <div className="rounded-card bg-pastel-rose p-4">
          <p className="text-xs text-ink-soft">Expenses (this month)</p>
          <p className="mt-1 text-lg font-bold text-ink">
            {formatCurrency(monthlyTotals.expense, "USD")}
          </p>
        </div>
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-chip bg-surface pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ink"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-chip bg-surface",
            showFilters && "bg-ink text-white",
          )}
          aria-pressed={showFilters}
          aria-label="Toggle filters"
        >
          <SlidersHorizontal className="size-4" />
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          categories={categories}
          paymentMethods={paymentMethods}
        />
      )}

      {/* Transaction list */}
      {isLoading ? (
        <p className="py-12 text-center text-sm text-ink-soft">Loading…</p>
      ) : transactions.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-soft">No transactions found.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {transactions.map((tx) => {
            const cat = tx.categoryId ? categoryMap[tx.categoryId] : null;
            const pm = tx.paymentMethodId ? paymentMap[tx.paymentMethodId] : null;
            const Icon = cat ? (iconMap[cat.icon] ?? iconMap["shapes"]) : iconMap["shapes"];
            const isExpense = tx.kind === "expense";
            return (
              <li
                key={tx.id}
                className="flex items-center gap-3 rounded-card bg-surface px-4 py-3"
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    cat?.color ?? "bg-pastel-stone",
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-ink">
                      {cat?.name ?? "Uncategorized"}
                    </p>
                    {tx.syncStatus === "pending" && (
                      <span className="rounded-chip bg-pastel-butter px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                        Pending
                      </span>
                    )}
                    {tx.syncStatus === "syncing" && (
                      <span className="rounded-chip bg-pastel-sky px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                        Syncing
                      </span>
                    )}
                    {tx.syncStatus === "failed" && (
                      <button
                        type="button"
                        onClick={() => void syncOutbox(queryClient, { includeFailed: true })}
                        className="rounded-chip bg-pastel-rose px-1.5 py-0.5 text-[10px] font-semibold text-red-600 underline"
                      >
                        Failed · Retry
                      </button>
                    )}
                  </div>
                  <p className="truncate text-xs text-ink-soft">
                    {tx.note || pm?.name || tx.date}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={cn(
                      "text-sm font-bold",
                      isExpense ? "text-red-500" : "text-green-600",
                    )}
                  >
                    {isExpense ? "-" : "+"}
                    {formatCurrency(tx.amountMinor, tx.currency as CurrencyCode)}
                  </span>
                  <span className="text-xs text-ink-faint">{tx.date}</span>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    aria-label="Edit"
                    onClick={() => setEditingTx(tx)}
                    className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:bg-surface active:scale-90"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => handleDelete(tx.id)}
                    className="flex size-8 items-center justify-center rounded-full text-ink-soft hover:text-red-500 active:scale-90"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editingTx && (
        <EditTransactionModal
          transaction={editingTx}
          categories={categories}
          paymentMethods={paymentMethods}
          onClose={() => setEditingTx(null)}
        />
      )}
    </div>
  );
}

// ─── Filter Panel ─────────────────────────────────────────────────────────────

type FilterPanelProps = {
  filters: TransactionFilters;
  onChange: (f: TransactionFilters) => void;
  categories: ReturnType<typeof useCategories>["data"] extends infer T ? T : never;
  paymentMethods: ReturnType<typeof usePaymentMethods>["data"] extends infer T ? T : never;
};

function FilterPanel({ filters, onChange, categories = [], paymentMethods = [] }: FilterPanelProps) {
  return (
    <div className="flex flex-col gap-3 rounded-card bg-surface p-4">
      {/* Kind */}
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">Type</p>
        <div className="flex gap-2">
          {(["expense", "income"] as TransactionKind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange({ ...filters, kind: filters.kind === k ? undefined : k })}
              className={cn(
                "rounded-chip px-4 py-1.5 text-sm font-medium transition-colors",
                filters.kind === k ? "bg-ink text-white" : "bg-white text-ink-soft",
              )}
            >
              {k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Currency */}
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-soft">Currency</p>
        <div className="flex gap-2">
          {(["USD", "KHR"] as CurrencyCode[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange({ ...filters, currency: filters.currency === c ? undefined : c })}
              className={cn(
                "rounded-chip px-4 py-1.5 text-sm font-medium transition-colors",
                filters.currency === c ? "bg-ink text-white" : "bg-white text-ink-soft",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            From
          </label>
          <input
            type="date"
            value={filters.dateFrom ?? ""}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value || undefined })}
            className="h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            To
          </label>
          <input
            type="date"
            value={filters.dateTo ?? ""}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value || undefined })}
            className="h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Category
        </label>
        <select
          value={filters.categoryId ?? ""}
          onChange={(e) => onChange({ ...filters, categoryId: e.target.value || undefined })}
          className="h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Payment method */}
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Payment method
        </label>
        <select
          value={filters.paymentMethodId ?? ""}
          onChange={(e) => onChange({ ...filters, paymentMethodId: e.target.value || undefined })}
          className="h-9 w-full rounded-chip bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
        >
          <option value="">All methods</option>
          {paymentMethods?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => onChange({})}
        className="mt-1 self-start text-xs text-ink-soft underline"
      >
        Clear all filters
      </button>
    </div>
  );
}
