"use client";

import { useCallback, useState } from "react";
import { applyKey, normalizeForCurrency, toMinor, type PadKey } from "@/lib/amount-input";
import { todayISO } from "@/lib/date";
import type { CurrencyCode, TransactionDraft, TransactionKind } from "@/types/transaction";

/** All in-progress entry state for the transaction screen. */
export function useTransactionDraft() {
  const [kind, setKindState] = useState<TransactionKind>("expense");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [paymentMethodId, setPaymentMethodId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [date, setDate] = useState<string | null>(null); // null = today

  const setKind = useCallback((next: TransactionKind) => {
    setKindState(next);
    setCategoryId(null);
  }, []);

  const toggleCurrency = useCallback(() => {
    const next: CurrencyCode = currency === "USD" ? "KHR" : "USD";
    setCurrency(next);
    setAmount((a) => normalizeForCurrency(a, next));
  }, [currency]);

  const press = useCallback(
    (key: PadKey) => setAmount((a) => applyKey(a, key, currency)),
    [currency],
  );

  const amountMinor = toMinor(amount, currency);

  const toDraft = useCallback(
    (): TransactionDraft => ({
      kind,
      currency,
      amountMinor,
      categoryId,
      paymentMethodId,
      note: note.trim(),
      date: date ?? todayISO(),
    }),
    [kind, currency, amountMinor, categoryId, paymentMethodId, note, date],
  );

  /** Clears the per-entry fields; keeps mode, currency. */
  const reset = useCallback(() => {
    setAmount("");
    setNote("");
    setDate(null);
  }, []);

  return {
    kind, currency, amount, amountMinor, categoryId, paymentMethodId, note, date,
    canSave: amountMinor > 0,
    setKind, toggleCurrency, press, setCategoryId, setPaymentMethodId, setNote, setDate,
    toDraft, reset,
  };
}
