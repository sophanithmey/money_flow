'use client';

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { categoryRepository } from '@/repositories/client-repositories';
import {
  cacheCategoriesLocally,
  getCachedCategoriesLocally,
} from '@/lib/offline-sync';
import type { Category } from '@/types/transaction';
import type { CreateCategoryInput, UpdateCategoryInput } from '@/lib/schemas';
import { budgetKeys } from '@/hooks/use-budgets';

export const categoryKeys = {
  all: ['categories'] as const,
  list: (kind?: string) => ['categories', 'list', kind ?? 'all'] as const,
  detail: (id: string) => ['categories', 'detail', id] as const,
};

export function useCategories(
  kind?: 'expense' | 'income',
  options?: Omit<UseQueryOptions<Category[]>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: categoryKeys.list(kind),
    queryFn: async () => {
      try {
        const list = await categoryRepository.list(kind);
        await cacheCategoriesLocally(list);
        return list;
      } catch (err) {
        const cached = await getCachedCategoriesLocally(kind);
        if (
          cached.length > 0 ||
          (typeof navigator !== 'undefined' && !navigator.onLine)
        ) {
          return cached;
        }
        throw err;
      }
    },
    staleTime: 5 * 60_000,
    ...options,
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => categoryRepository.getById(id),
    staleTime: 5 * 60_000,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) =>
      categoryRepository.create(input),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: categoryKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
      ]);
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCategoryInput }) =>
      categoryRepository.update(id, input),
    onSuccess: async (updated) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: categoryKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
        qc.setQueryData(categoryKeys.detail(updated.id), updated),
      ]);
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryRepository.delete(id),
    onSuccess: async (_data, id) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: categoryKeys.all }),
        qc.invalidateQueries({ queryKey: budgetKeys.all }),
      ]);
      qc.removeQueries({ queryKey: categoryKeys.detail(id) });
    },
  });
}
