"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentMethodRepository } from "@/repositories/client-repositories";
import {
  cachePaymentMethodsLocally,
  getCachedPaymentMethodsLocally,
} from "@/lib/offline-sync";
import type { PaymentMethod } from "@/types/transaction";
import type { CreatePaymentMethodInput, UpdatePaymentMethodInput } from "@/lib/schemas";

export const paymentMethodKeys = {
  all: ["payment-methods"] as const,
  list: () => ["payment-methods", "list"] as const,
  detail: (id: string) => ["payment-methods", "detail", id] as const,
};

export function usePaymentMethods() {
  return useQuery({
    queryKey: paymentMethodKeys.list(),
    queryFn: async () => {
      try {
        const list = await paymentMethodRepository.list();
        await cachePaymentMethodsLocally(list);
        return list;
      } catch (err) {
        const cached = await getCachedPaymentMethodsLocally();
        if (cached.length > 0 || (typeof navigator !== "undefined" && !navigator.onLine)) {
          return cached;
        }
        throw err;
      }
    },
    staleTime: 5 * 60_000,
  });
}

export function usePaymentMethod(id: string) {
  return useQuery({
    queryKey: paymentMethodKeys.detail(id),
    queryFn: () => paymentMethodRepository.getById(id),
    staleTime: 5 * 60_000,
  });
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePaymentMethodInput) => paymentMethodRepository.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentMethodKeys.all });
    },
  });
}

export function useUpdatePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePaymentMethodInput }) =>
      paymentMethodRepository.update(id, input),
    onSuccess: (updated: PaymentMethod) => {
      qc.invalidateQueries({ queryKey: paymentMethodKeys.all });
      qc.setQueryData(paymentMethodKeys.detail(updated.id), updated);
    },
  });
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => paymentMethodRepository.delete(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: paymentMethodKeys.all });
      qc.removeQueries({ queryKey: paymentMethodKeys.detail(id) });
    },
  });
}
