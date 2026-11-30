"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api";
import type { CurrencyCode } from "@/types/transaction";
import type {
  SafeToSpendResult,
  SavingsReserveConfig,
} from "@/types/safe-to-spend";

export const safeToSpendKeys = {
  all: ["safe-to-spend"] as const,
  byCurrency: (currency: CurrencyCode) => ["safe-to-spend", currency] as const,
};

async function fetchSafeToSpend(
  currency: CurrencyCode,
): Promise<SafeToSpendResult> {
  const res = await fetch(`/api/safe-to-spend?currency=${currency}`);
  const json: ApiResponse<SafeToSpendResult> = await res.json();
  if (!json.ok) throw new Error(json.error.message);
  return json.data;
}

async function putReserves(
  input: SavingsReserveConfig,
): Promise<SafeToSpendResult> {
  const res = await fetch("/api/safe-to-spend", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const json: ApiResponse<SafeToSpendResult> = await res.json();
  if (!json.ok) throw new Error(json.error.message);
  return json.data;
}

export function useSafeToSpend(currency: CurrencyCode) {
  return useQuery({
    queryKey: safeToSpendKeys.byCurrency(currency),
    queryFn: () => fetchSafeToSpend(currency),
    staleTime: 30_000,
  });
}

export function useUpdateSavingsReserves() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: putReserves,
    onSuccess: (data) => {
      qc.setQueryData(safeToSpendKeys.byCurrency(data.currency), data);
    },
  });
}
