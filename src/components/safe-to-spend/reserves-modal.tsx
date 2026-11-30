"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useUpdateSavingsReserves } from "@/hooks/use-safe-to-spend";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  currency: CurrencyCode;
  initialPlannedMinor: number;
  initialBufferMinor: number;
  onClose: () => void;
};

function toDisplayAmount(minor: number, currency: CurrencyCode): string {
  if (minor <= 0) return "0";
  return currency === "KHR" ? String(minor) : (minor / 100).toFixed(2);
}

function toMinorUnits(raw: string, currency: CurrencyCode): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return currency === "KHR" ? Math.round(num) : Math.round(num * 100);
}

export function ReservesModal({
  currency,
  initialPlannedMinor,
  initialBufferMinor,
  onClose,
}: Props) {
  const [planned, setPlanned] = useState(() =>
    toDisplayAmount(initialPlannedMinor, currency),
  );
  const [buffer, setBuffer] = useState(() =>
    toDisplayAmount(initialBufferMinor, currency),
  );
  const [error, setError] = useState<string | null>(null);
  const updateReserves = useUpdateSavingsReserves();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    try {
      await updateReserves.mutateAsync({
        currency,
        plannedSavingsMinor: toMinorUnits(planned, currency),
        emergencyBufferMinor: toMinorUnits(buffer, currency),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save reserves");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserves-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 sm:items-center"
    >
      <div className="w-full max-w-md rounded-card bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 id="reserves-modal-title" className="text-base font-bold text-ink">
            Configure {currency} Reserves
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full bg-surface text-ink-soft"
          >
            <X className="size-4" />
          </button>
        </div>

        <p className="mt-1 text-xs text-ink-soft">
          Set aside savings and a safety buffer before calculating your daily
          Safe-to-Spend allowance.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <div>
            <label
              htmlFor="planned-savings-input"
              className="mb-1 block text-xs font-semibold text-ink-soft"
            >
              Planned savings ({currency})
            </label>
            <input
              id="planned-savings-input"
              type="number"
              min="0"
              step={currency === "KHR" ? "100" : "0.01"}
              value={planned}
              onChange={(e) => setPlanned(e.target.value)}
              className="h-11 w-full rounded-2xl bg-surface px-3.5 text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          <div>
            <label
              htmlFor="emergency-buffer-input"
              className="mb-1 block text-xs font-semibold text-ink-soft"
            >
              Emergency buffer ({currency})
            </label>
            <input
              id="emergency-buffer-input"
              type="number"
              min="0"
              step={currency === "KHR" ? "100" : "0.01"}
              value={buffer}
              onChange={(e) => setBuffer(e.target.value)}
              className="h-11 w-full rounded-2xl bg-surface px-3.5 text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-ink"
            />
          </div>

          {error && (
            <p className="rounded-2xl bg-pastel-rose px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-chip bg-surface py-2.5 text-sm font-semibold text-ink-soft"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateReserves.isPending}
              className="flex-1 rounded-chip bg-ink py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {updateReserves.isPending ? "Saving…" : "Save reserves"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
