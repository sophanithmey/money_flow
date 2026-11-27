"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useUpdateTransaction } from "@/hooks/use-transactions";
import { useCategories } from "@/hooks/use-categories";
import { usePaymentMethods } from "@/hooks/use-payment-methods";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/cn";
import type { Transaction, Category, PaymentMethod, TransactionKind, CurrencyCode } from "@/types/transaction";
import { todayISO } from "@/lib/date";

type Props = {
  transaction: Transaction;
  categories: Category[];
  paymentMethods: PaymentMethod[];
  onClose: () => void;
};

export function EditTransactionModal({ transaction, categories, paymentMethods, onClose }: Props) {
  const updateTx = useUpdateTransaction();
  const [kind, setKind] = useState<TransactionKind>(transaction.kind);
  const [currency, setCurrency] = useState<CurrencyCode>(transaction.currency as CurrencyCode);
  const [amountStr, setAmountStr] = useState(
    transaction.currency === "USD"
      ? (transaction.amountMinor / 100).toFixed(2)
      : String(transaction.amountMinor),
  );
  const [categoryId, setCategoryId] = useState<string | null>(transaction.categoryId);
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(transaction.paymentMethodId);
  const [note, setNote] = useState(transaction.note);
  const [date, setDate] = useState(transaction.date);

  const filteredCategories = categories.filter((c) => c.kind === kind);

  const amountMinor =
    currency === "USD" ? Math.round(parseFloat(amountStr || "0") * 100) : parseInt(amountStr || "0", 10);
  const canSave = amountMinor > 0;

  async function handleSave() {
    if (!canSave) return;
    await updateTx.mutateAsync({
      id: transaction.id,
      input: { kind, currency, amountMinor, categoryId, paymentMethodId, note, date },
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-app rounded-t-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Edit Transaction</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full bg-surface"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Kind */}
          <div className="flex gap-2">
            {(["expense", "income"] as TransactionKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => { setKind(k); setCategoryId(null); }}
                className={cn(
                  "flex-1 rounded-chip py-2 text-sm font-semibold transition-colors",
                  kind === k ? "bg-ink text-white" : "bg-surface text-ink-soft",
                )}
              >
                {k.charAt(0).toUpperCase() + k.slice(1)}
              </button>
            ))}
          </div>

          {/* Amount + Currency */}
          <div className="flex gap-2">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="h-11 rounded-chip bg-surface px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-ink"
            >
              <option value="USD">USD</option>
              <option value="KHR">KHR</option>
            </select>
            <input
              type="number"
              inputMode="decimal"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="h-11 flex-1 rounded-chip bg-surface px-4 text-sm outline-none focus:ring-2 focus:ring-ink"
              placeholder="0.00"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">Category</label>
            <select
              value={categoryId ?? ""}
              onChange={(e) => setCategoryId(e.target.value || null)}
              className="h-11 w-full rounded-chip bg-surface px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
            >
              <option value="">None</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment method */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">Payment method</label>
            <select
              value={paymentMethodId ?? ""}
              onChange={(e) => setPaymentMethodId(e.target.value || null)}
              className="h-11 w-full rounded-chip bg-surface px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
            >
              <option value="">None</option>
              {paymentMethods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">Date</label>
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 w-full rounded-chip bg-surface px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          {/* Note */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">Note</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              placeholder="Add a note…"
              className="h-11 w-full rounded-chip bg-surface px-3 text-sm outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <button
            type="button"
            disabled={!canSave || updateTx.isPending}
            onClick={handleSave}
            className="mt-2 h-12 w-full rounded-chip bg-ink text-sm font-semibold text-white disabled:opacity-40"
          >
            {updateTx.isPending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
