'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useTransactions,
  useDeleteTransaction,
  useDailySummaries,
} from '@/hooks/use-transactions';
import { useCategories } from '@/hooks/use-categories';
import { usePaymentMethods } from '@/hooks/use-payment-methods';
import { useUnsyncedTransactions } from '@/hooks/use-offline-sync';
import type { TransactionFilters, Transaction } from '@/types/transaction';

function getMonthRange() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
  return { dateFrom: `${y}-${m}-01`, dateTo: `${y}-${m}-${lastDay}` };
}

export function useActivityScreen() {
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const toggleFilters = useCallback(() => setShowFilters((v) => !v), []);
  const closeEdit = useCallback(() => setEditingTx(null), []);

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

  const monthlyTotals = useMemo(
    () =>
      dailySummaries.reduce(
        (acc, s) => {
          acc.expense += s.totalExpense;
          acc.income += s.totalIncome;
          return acc;
        },
        { expense: 0, income: 0 },
      ),
    [dailySummaries],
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
      if (filters.categoryId && t.categoryId !== filters.categoryId)
        return false;
      if (
        filters.paymentMethodId &&
        t.paymentMethodId !== filters.paymentMethodId
      )
        return false;
      if (filters.dateFrom && t.date < filters.dateFrom) return false;
      if (filters.dateTo && t.date > filters.dateTo) return false;
      if (search && !t.note.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
    return [...matchingUnsynced, ...serverItems];
  }, [data?.items, unsynced, filters, search]);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm('Delete this transaction?')) return;
      await deleteTx.mutateAsync(id);
    },
    [deleteTx],
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories],
  );
  const paymentMap = useMemo(
    () => Object.fromEntries(paymentMethods.map((p) => [p.id, p])),
    [paymentMethods],
  );

  return {
    // state
    filters,
    setFilters,
    search,
    setSearch,
    showFilters,
    toggleFilters,
    editingTx,
    setEditingTx,
    closeEdit,
    // data
    isLoading,
    transactions,
    categories,
    paymentMethods,
    categoryMap,
    paymentMap,
    monthlyTotals,
    queryClient,
    handleDelete,
  };
}
