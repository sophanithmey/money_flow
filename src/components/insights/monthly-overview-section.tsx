"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import { formatShortDate } from "@/lib/insights/date-utils";
import type { MonthlyOverview } from "@/types/insights";
import type { CurrencyCode } from "@/types/transaction";
import { cn } from "@/lib/cn";

type Props = {
  overview: MonthlyOverview;
  currency: CurrencyCode;
  periodLabel: string;
  comparisonPeriodLabel: string;
};

export function MonthlyOverviewSection({
  overview,
  currency,
  periodLabel,
  comparisonPeriodLabel,
}: Props) {
  const {
    totalSpending,
    previousMonthSpending,
    deltaPercent,
    averageDailySpending,
    highestSpendingDay,
    elapsedDays,
  } = overview;

  const isUp = deltaPercent !== null && deltaPercent > 0;
  const isDown = deltaPercent !== null && deltaPercent < 0;

  return (
    <section aria-labelledby="insights-overview-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2
          id="insights-overview-heading"
          className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
        >
          Monthly Overview
        </h2>
        <span className="text-xs text-ink-faint">{periodLabel}</span>
      </div>

      {/* Hero spending card */}
      <div className="rounded-card bg-pastel-rose p-5">
        <p className="text-xs font-medium text-ink-soft">Total spending</p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
          {formatCurrency(totalSpending, currency)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {deltaPercent !== null ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-chip px-2.5 py-1 text-xs font-semibold",
                isUp && "bg-white/80 text-red-600",
                isDown && "bg-white/80 text-green-700",
                !isUp && !isDown && "bg-white/80 text-ink-soft",
              )}
            >
              {isUp && <ArrowUpRight className="size-3.5" />}
              {isDown && <ArrowDownRight className="size-3.5" />}
              {!isUp && !isDown && <Minus className="size-3.5" />}
              {deltaPercent > 0 ? `+${deltaPercent}%` : `${deltaPercent}%`} vs{" "}
              {comparisonPeriodLabel}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-chip bg-white/70 px-2.5 py-1 text-xs font-medium text-ink-soft">
              {previousMonthSpending === 0
                ? `No spending recorded in ${comparisonPeriodLabel}`
                : `Compared to ${comparisonPeriodLabel}`}
            </span>
          )}
        </div>
      </div>

      {/* Average daily & Highest day */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-card bg-surface p-4">
          <p className="text-xs text-ink-soft">Avg. daily spend</p>
          <p className="mt-1 text-lg font-bold text-ink">
            {formatCurrency(averageDailySpending, currency)}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-faint">
            Over {elapsedDays} day{elapsedDays === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-card bg-surface p-4">
          <p className="text-xs text-ink-soft">Highest spend day</p>
          {highestSpendingDay ? (
            <>
              <p className="mt-1 text-lg font-bold text-ink">
                {formatCurrency(highestSpendingDay.amount, currency)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-faint">
                {formatShortDate(highestSpendingDay.date)}
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm font-medium text-ink-faint">No data</p>
          )}
        </div>
      </div>
    </section>
  );
}
