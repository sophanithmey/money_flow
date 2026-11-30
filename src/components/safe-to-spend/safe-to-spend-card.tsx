"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Info,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useSafeToSpend } from "@/hooks/use-safe-to-spend";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/cn";
import type { CurrencyCode } from "@/types/transaction";
import { ReservesModal } from "./reserves-modal";

type Props = {
  currency: CurrencyCode;
};

export function SafeToSpendCard({ currency }: Props) {
  const { data, isLoading, error } = useSafeToSpend(currency);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showReservesModal, setShowReservesModal] = useState(false);

  if (isLoading) {
    return (
      <div className="h-44 animate-pulse rounded-card bg-surface" />
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-card bg-surface p-4 text-xs text-ink-soft">
        Safe-to-Spend is unavailable right now.
      </div>
    );
  }

  const isNegative = data.safeToSpendMinor < 0;
  const totalSavingsReserve =
    data.plannedSavingsMinor + data.emergencyBufferMinor;

  return (
    <section
      aria-labelledby="safe-to-spend-heading"
      className="flex flex-col gap-3 rounded-card bg-surface p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-brand" />
            <h2
              id="safe-to-spend-heading"
              className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
            >
              Safe-to-Spend
            </h2>
          </div>
          {data.hasSufficientData ? (
            <p
              className={cn(
                "mt-1.5 text-3xl font-bold tracking-tight",
                isNegative ? "text-red-600" : "text-ink",
              )}
            >
              {formatCurrency(data.safeToSpendMinor, currency)}
            </p>
          ) : (
            <p className="mt-1.5 text-lg font-semibold text-ink-soft">
              Needs wallet balance
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowReservesModal(true)}
          className="inline-flex items-center gap-1.5 rounded-chip bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-xs transition-transform active:scale-95"
        >
          <SlidersHorizontal className="size-3.5" />
          Reserves
        </button>
      </div>

      {/* Daily spending suggestion */}
      {data.hasSufficientData && (
        <div className="flex items-center justify-between rounded-2xl bg-pastel-mint px-3.5 py-2.5">
          <span className="text-xs font-medium text-ink-soft">
            Daily spending suggestion
          </span>
          <span className="text-sm font-bold text-ink">
            {formatCurrency(data.dailySuggestionMinor, currency)} / day
          </span>
        </div>
      )}

      {/* Available balance & reservations summary */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink-soft">Available balance</p>
          <p className="mt-0.5 text-sm font-bold text-ink">
            {formatCurrency(data.liquidBalanceMinor, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink-soft">Upcoming commitments</p>
          <p className="mt-0.5 text-sm font-bold text-ink">
            -{formatCurrency(data.upcomingCommitmentsMinor, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink-soft">Planned savings</p>
          <p className="mt-0.5 text-sm font-bold text-ink">
            -{formatCurrency(totalSavingsReserve, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white px-3 py-2.5">
          <p className="text-[11px] text-ink-soft">Reserved debts</p>
          <p className="mt-0.5 text-sm font-bold text-ink">
            -{formatCurrency(data.reservedDebtMinor, currency)}
          </p>
        </div>
      </div>

      {/* Insufficient data or exclusion warnings */}
      {data.warnings.length > 0 && (
        <div className="flex items-start gap-2 rounded-2xl bg-pastel-butter px-3 py-2.5 text-xs text-ink-soft">
          <Info className="mt-0.5 size-3.5 shrink-0 text-ink" />
          <div className="flex flex-col gap-1">
            {data.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </div>
      )}

      {/* Expandable calculation breakdown */}
      <button
        type="button"
        onClick={() => setShowBreakdown((v) => !v)}
        aria-expanded={showBreakdown}
        className="flex items-center justify-between pt-1 text-xs font-semibold text-ink-soft"
      >
        <span>How this was calculated</span>
        {showBreakdown ? (
          <ChevronUp className="size-4" />
        ) : (
          <ChevronDown className="size-4" />
        )}
      </button>

      {showBreakdown && (
        <div className="flex flex-col gap-2 rounded-2xl bg-white p-3.5">
          <p className="text-xs leading-relaxed text-ink-soft">
            {data.explanation}
          </p>
          <ul className="mt-1 flex flex-col gap-1.5 border-t border-line pt-2">
            {data.breakdown.map((step) => (
              <li
                key={step.id}
                className="flex items-baseline justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-ink",
                      step.operation === "result"
                        ? "font-bold"
                        : "font-medium",
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-[11px] text-ink-faint">{step.detail}</p>
                </div>
                <span
                  className={cn(
                    "shrink-0 font-semibold",
                    step.operation === "subtract" && "text-ink-soft",
                    step.operation === "result" && "font-bold text-ink",
                  )}
                >
                  {step.operation === "subtract" ? "-" : ""}
                  {formatCurrency(step.amountMinor, currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showReservesModal && (
        <ReservesModal
          currency={currency}
          initialPlannedMinor={data.plannedSavingsMinor}
          initialBufferMinor={data.emergencyBufferMinor}
          onClose={() => setShowReservesModal(false)}
        />
      )}
    </section>
  );
}
