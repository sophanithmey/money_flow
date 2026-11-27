"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EntryHeader } from "./entry-header";
import { TodaySummary } from "./today-summary";
import { AmountCard } from "./amount-card";
import { CategoryPicker } from "./category-picker";
import { Keypad } from "./keypad";
import { SaveToast } from "./save-toast";
import { useTransactionDraft } from "@/hooks/use-transaction-draft";
import { useKeypadShortcuts } from "@/hooks/use-keypad-shortcuts";
import { useCreateTransaction, useTodaySummary } from "@/hooks/use-transactions";
import { useCategories } from "@/hooks/use-categories";
import { usePaymentMethods } from "@/hooks/use-payment-methods";
import { useUnsyncedTransactions, useOnlineStatus } from "@/hooks/use-offline-sync";
import { formatCurrency } from "@/lib/format-currency";
import { todayISO } from "@/lib/date";
import type { CurrencyCode } from "@/types/transaction";

export function TransactionEntryScreen() {
  const draft = useTransactionDraft();
  const createTx = useCreateTransaction();
  const online = useOnlineStatus();
  const { data: todaySummaries = [] } = useTodaySummary();
  const unsyncedTransactions = useUnsyncedTransactions();
  const { data: categories = [] } = useCategories(draft.kind);
  const { data: paymentMethods = [] } = usePaymentMethods();
  const [toast, setToast] = useState<string | null>(null);

  useKeypadShortcuts(draft.press);

  // Auto-select first category when categories load or kind changes
  useEffect(() => {
    if (categories.length > 0 && !draft.categoryId) {
      draft.setCategoryId(categories[0].id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, draft.kind]);

  // Auto-select default payment method
  useEffect(() => {
    if (paymentMethods.length > 0 && !draft.paymentMethodId) {
      const def = paymentMethods.find((p) => p.isDefault) ?? paymentMethods[0];
      draft.setPaymentMethodId(def.id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentMethods]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // Compute today's spent from server summary + any unsynced local transactions
  const spentToday = useMemo(() => {
    const totals: Record<CurrencyCode, number> = { USD: 0, KHR: 0 };
    for (const s of todaySummaries) {
      totals[s.currency as CurrencyCode] += s.totalExpense;
    }
    const today = todayISO();
    for (const t of unsyncedTransactions) {
      if (t.kind === "expense" && t.date === today) {
        totals[t.currency as CurrencyCode] += t.amountMinor;
      }
    }
    return totals;
  }, [todaySummaries, unsyncedTransactions]);

  const save = useCallback(async () => {
    if (!draft.canSave) return;
    const tx = draft.toDraft();
    try {
      const created = await createTx.mutateAsync({
        kind: tx.kind,
        currency: tx.currency,
        amountMinor: tx.amountMinor,
        categoryId: tx.categoryId,
        paymentMethodId: tx.paymentMethodId,
        note: tx.note,
        date: tx.date,
      });
      draft.reset();
      const cat = categories.find((c) => c.id === created.categoryId);
      const label = !online
        ? "Saved offline"
        : created.kind === "expense"
          ? "Expense saved"
          : "Income saved";
      setToast(`${label}: ${formatCurrency(created.amountMinor, created.currency)} ${cat?.name ?? ""}`);
    } catch {
      setToast("Failed to save. Try again.");
    }
  }, [draft, createTx, categories, online]);

  return (
    <>
      <SaveToast message={toast} />
      <EntryHeader kind={draft.kind} onKindChange={draft.setKind} />
      <TodaySummary spent={spentToday} />
      <AmountCard
        draft={draft}
        categories={categories}
        paymentMethods={paymentMethods}
      />
      <CategoryPicker
        kind={draft.kind}
        value={draft.categoryId}
        onChange={draft.setCategoryId}
        categories={categories}
      />
      <Keypad
        currency={draft.currency}
        canSave={draft.canSave && !createTx.isPending}
        onPress={draft.press}
        onToggleCurrency={draft.toggleCurrency}
        onSave={save}
      />
    </>
  );
}
