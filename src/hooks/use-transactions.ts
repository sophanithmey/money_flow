'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionRepository } from '@/repositories/client-repositories';
import { budgetKeys } from '@/hooks/use-budgets';
import { queueCreateTransaction, syncOutbox } from '@/lib/offline-sync';
import type { TransactionFilters } from '@/types/transaction';
import type {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '@/lib/schemas';

export const transactionKeys = {
  all: ['transactions'] as const,
  lists: () => ['transactions', 'list'] as const,
  list: (filters: TransactionFilters) =>
    ['transactions', 'list', filters] as const,
  detail: (id: string) => ['transactions', 'detail', id] as const,
  todaySummary: () => ['transactions', 'summary', 'today'] as const,
  dailySummary: (from: string, to: string) =>
    ['transactions', 'summary', 'daily', from, to] as const,
  monthlySummary: (year?: number) =>
    ['transactions', 'summary', 'monthly', year] as const,
};

export function useTransactions(filters: TransactionFilters = {}) {
  return useQuery({
    queryKey: transactionKeys.list(filters),
    queryFn: () => transactionRepository.list(filters),
    staleTime: 30_000,
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => transactionRepository.getById(id),
    staleTime: 30_000,
  });
}

export function useTodaySummary() {
  return useQuery({
    queryKey: transactionKeys.todaySummary(),
    queryFn: () => transactionRepository.getTodaySummary(),
    staleTime: 10_000,
    refetchInterval: 60_000,
  });
}

export function useDailySummaries(dateFrom: string, dateTo: string) {
  return useQuery({
    queryKey: transactionKeys.dailySummary(dateFrom, dateTo),
    queryFn: () => transactionRepository.getDailySummaries(dateFrom, dateTo),
    staleTime: 60_000,
  });
}

export function useMonthlySummaries(year?: number) {
  return useQuery({
    queryKey: transactionKeys.monthlySummary(year),
    queryFn: () => transactionRepository.getMonthlySummaries(year),
    staleTime: 60_000,
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTransactionInput) => {
      const localTx = await queueCreateTransaction(input);
      if (typeof navigator === 'undefined' || navigator.onLine) {
        void syncOutbox(qc);
      }
      return localTx;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: transactionKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
      ]);
    },
  });
}

export function useUpdateTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateTransactionInput;
    }) => transactionRepository.update(id, input),
    onSuccess: async (updated) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: transactionKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
        qc.setQueryData(transactionKeys.detail(updated.id), updated),
      ]);
    },
  });
}

export function useDeleteTransaction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => transactionRepository.delete(id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: transactionKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
      ]);
      qc.removeQueries({ queryKey: transactionKeys.detail(id) });
    },
  });
}
