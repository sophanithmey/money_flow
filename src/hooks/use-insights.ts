"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { transactionRepository } from "@/repositories/client-repositories";
import { useCategories } from "@/hooks/use-categories";
import { usePaymentMethods } from "@/hooks/use-payment-methods";
import { useUnsyncedTransactions } from "@/hooks/use-offline-sync";
import { getInsightsDateWindows } from "@/lib/insights/date-utils";
import { buildInsightsReport } from "@/lib/insights/calculate-insights";
import type { CurrencyCode, Transaction } from "@/types/transaction";
import type { InsightsReport } from "@/types/insights";

async function fetchExpenseLookback(
  dateFrom: string,
  dateTo: string,
): Promise<Transaction[]> {
  const all: Transaction[] = [];
  const limit = 100;
  let page = 1;

  while (page <= 5) {
    const res = await transactionRepository.list({
      kind: "expense",
      dateFrom,
      dateTo,
      page,
      limit,
    });
    all.push(...res.items);
    if (res.items.length < limit || all.length >= res.total) {
      break;
    }
    page += 1;
  }

  return all;
}

export function useInsights(currency: CurrencyCode) {
  const { lookbackStart, today } = useMemo(() => getInsightsDateWindows(), []);

  const txQuery = useQuery({
    queryKey: ["insights", "expenses", lookbackStart, today],
    queryFn: () => fetchExpenseLookback(lookbackStart, today),
    staleTime: 60_000,
  });

  const unsynced = useUnsyncedTransactions();
  const { data: categories = [], isLoading: catsLoading } =
    useCategories("expense");
  const { data: paymentMethods = [], isLoading: pmsLoading } =
    usePaymentMethods();

  const mergedExpenses = useMemo(() => {
    const serverItems = txQuery.data ?? [];
    const serverClientIds = new Set(
      serverItems.map((t) => t.clientId).filter(Boolean),
    );
    const localExpenses = unsynced.filter(
      (t) =>
        t.kind === "expense" &&
        (!t.clientId || !serverClientIds.has(t.clientId)),
    );
    return [...localExpenses, ...serverItems];
  }, [txQuery.data, unsynced]);

  const availableCurrencies = useMemo(() => {
    const set = new Set<CurrencyCode>();
    for (const tx of mergedExpenses) {
      set.add(tx.currency);
    }
    return Array.from(set);
  }, [mergedExpenses]);

  const report: InsightsReport = useMemo(
    () =>
      buildInsightsReport({
        transactions: mergedExpenses,
        categories,
        paymentMethods,
        currency,
      }),
    [mergedExpenses, categories, paymentMethods, currency],
  );

  return {
    report,
    availableCurrencies,
    isLoading: txQuery.isLoading || catsLoading || pmsLoading,
    error: txQuery.error,
  };
}
