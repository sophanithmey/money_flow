'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { budgetClientRepository } from '@/repositories/budget-client-repository';
import type {
  CreateBudgetInput,
  UpdateBudgetInput,
} from '@/lib/schemas/budget';
import type { CurrencyCode } from '@/types/transaction';

export const budgetKeys = {
  all: ['budgets'] as const,
  overview: (month: string, currency: CurrencyCode) =>
    ['budgets', 'overview', month, currency] as const,
  detail: (id: string) => ['budgets', 'detail', id] as const,
};

export function useBudgetOverview(month: string, currency: CurrencyCode) {
  return useQuery({
    queryKey: budgetKeys.overview(month, currency),
    queryFn: () => budgetClientRepository.getOverview(month, currency),
    staleTime: 30_000,
  });
}

function useInvalidateBudgets() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: budgetKeys.all });
}

export function useCreateBudget() {
  const invalidate = useInvalidateBudgets();
  return useMutation({
    mutationFn: (input: CreateBudgetInput) =>
      budgetClientRepository.create(input),
    onSuccess: invalidate,
  });
}

export function useUpdateBudget() {
  const invalidate = useInvalidateBudgets();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateBudgetInput }) =>
      budgetClientRepository.update(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteBudget() {
  const invalidate = useInvalidateBudgets();
  return useMutation({
    mutationFn: (id: string) => budgetClientRepository.remove(id),
    onSuccess: invalidate,
  });
}
