'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiResponse } from '@/types/api';
import type {
  Subscription,
  SubscriptionCostSummary,
  SubscriptionPayment,
  SubscriptionWalletOption,
} from '@/types/subscription';
import type {
  ConfirmSubscriptionPaymentInput,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from '@/lib/schemas/subscription';

export type SubscriptionsResponse = {
  items: Subscription[];
  wallets: SubscriptionWalletOption[];
  costSummary: SubscriptionCostSummary[];
};

export const subscriptionKeys = {
  all: ['subscriptions'] as const,
};

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const json: ApiResponse<T> = await res.json();
  if (!json.ok) throw new Error(json.error.message);
  return json.data;
}

export function useSubscriptions() {
  return useQuery({
    queryKey: subscriptionKeys.all,
    queryFn: () => apiFetch<SubscriptionsResponse>('/api/subscriptions'),
    staleTime: 30_000,
  });
}

export function useCreateSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSubscriptionInput) =>
      apiFetch<Subscription>('/api/subscriptions', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: subscriptionKeys.all }),
        qc.invalidateQueries({ queryKey: ['safe-to-spend'] }),
      ]);
    },
  });
}

export function useUpdateSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateSubscriptionInput;
    }) =>
      apiFetch<Subscription>(`/api/subscriptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: subscriptionKeys.all }),
        qc.invalidateQueries({ queryKey: ['safe-to-spend'] }),
      ]);
    },
  });
}

export function useConfirmSubscriptionPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input?: ConfirmSubscriptionPaymentInput;
    }) =>
      apiFetch<{
        subscription: Subscription;
        payment: SubscriptionPayment;
        transactionId: string;
      }>(`/api/subscriptions/${id}/confirm`, {
        method: 'POST',
        body: JSON.stringify(input ?? {}),
      }),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: subscriptionKeys.all }),
        qc.invalidateQueries({ queryKey: ['safe-to-spend'] }),
        qc.invalidateQueries({ queryKey: ['transactions'] }),
        qc.invalidateQueries({ queryKey: ['insights'] }),
        qc.invalidateQueries({ queryKey: ['budgets'] }),
      ]);
    },
  });
}
