"use client";

import { useCallback, useMemo, useState } from "react";
import { todayISO } from "@/lib/date";
import type { CurrencyCode, Transaction, TransactionDraft } from "@/types/transaction";

/** In-memory transaction list (kept for offline/fallback scenarios). */
export function useLocalTransactions() {
  const [items, setItems] = useState<Transaction[]>([]);

  const add = useCallback((draft: TransactionDraft) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date().toISOString();
    setItems((prev) => [{ ...draft, id, createdAt: now, updatedAt: now }, ...prev]);
  }, []);

  const spentToday = useMemo(() => {
    const today = todayISO();
    const totals: Record<CurrencyCode, number> = { USD: 0, KHR: 0 };
    for (const t of items) {
      if (t.kind === "expense" && t.date === today) totals[t.currency] += t.amountMinor;
    }
    return totals;
  }, [items]);

  return { items, add, spentToday };
}
