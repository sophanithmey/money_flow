"use client";

import { useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { useInsights } from "@/hooks/use-insights";
import { cn } from "@/lib/cn";
import type { CurrencyCode } from "@/types/transaction";
import { MonthlyOverviewSection } from "./monthly-overview-section";
import { SpendingHabitsSection } from "./spending-habits-section";
import { SpendingTrendsSection } from "./spending-trends-section";
import { SmartObservationsSection } from "./smart-observations-section";
import { RecurringExpensesSection } from "./recurring-expenses-section";
import { SavingOpportunitiesSection } from "./saving-opportunities-section";
import { SafeToSpendCard } from "@/components/safe-to-spend/safe-to-spend-card";

const CURRENCIES: CurrencyCode[] = ["USD", "KHR"];

export function InsightsScreen() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode | null>(
    null,
  );

  // Use selected currency, or fall back to USD (and auto-switch if user only has KHR)
  const initialCurrency = selectedCurrency ?? "USD";
  const { availableCurrencies, isLoading, error } = useInsights(initialCurrency);

  const activeCurrency: CurrencyCode =
    selectedCurrency ??
    (availableCurrencies.length === 1 ? availableCurrencies[0] : "USD");

  const activeInsights = useInsights(activeCurrency);
  const { report } = activeInsights;

  return (
    <div className="flex flex-col gap-6 pt-4 pb-6">
      {/* Header + currency toggle */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Insights</h1>
          <p className="text-xs text-ink-soft">
            {report.periodLabel} vs {report.comparisonPeriodLabel}
          </p>
        </div>

        <div
          role="group"
          aria-label="Currency"
          className="flex rounded-chip bg-surface p-1"
        >
          {CURRENCIES.map((c) => {
            const active = activeCurrency === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCurrency(c)}
                className={cn(
                  "rounded-chip px-3 py-1 text-xs font-semibold transition-colors",
                  active ? "bg-ink text-white" : "text-ink-soft",
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      </header>

      <SafeToSpendCard currency={activeCurrency} />

      {isLoading || activeInsights.isLoading ? (
        <div className="flex flex-col gap-3">
          <div className="h-32 animate-pulse rounded-card bg-surface" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 animate-pulse rounded-card bg-surface" />
            <div className="h-24 animate-pulse rounded-card bg-surface" />
          </div>
          <div className="h-44 animate-pulse rounded-card bg-surface" />
        </div>
      ) : error || activeInsights.error ? (
        <div className="rounded-card bg-pastel-rose p-5 text-center">
          <p className="text-sm font-semibold text-ink">
            Could not load insights
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            Check your connection and try again.
          </p>
        </div>
      ) : !report.hasEnoughData ? (
        <div className="flex flex-col items-center rounded-card bg-surface px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-pastel-sky text-ink">
            <BarChart3 className="size-6" />
          </span>
          <p className="mt-3 text-base font-semibold text-ink">
            No {activeCurrency} expenses yet
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-soft">
            Log a few {activeCurrency} expenses to see your monthly overview,
            spending habits, trends, and saving opportunities.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-chip bg-ink px-5 py-2 text-xs font-semibold text-white"
          >
            Add expense
          </Link>
        </div>
      ) : (
        <>
          <MonthlyOverviewSection
            overview={report.overview}
            currency={activeCurrency}
            periodLabel={report.periodLabel}
            comparisonPeriodLabel={report.comparisonPeriodLabel}
          />

          <SpendingHabitsSection
            topCategories={report.topCategories}
            paymentBreakdown={report.paymentBreakdown}
            currency={activeCurrency}
          />

          <SpendingTrendsSection
            weeklyTrends={report.weeklyTrends}
            dailyPatterns={report.dailyPatterns}
            weekdayVsWeekend={report.weekdayVsWeekend}
            currency={activeCurrency}
          />

          <SmartObservationsSection observations={report.observations} />

          <RecurringExpensesSection
            recurringExpenses={report.recurringExpenses}
            currency={activeCurrency}
          />

          <SavingOpportunitiesSection
            opportunities={report.savingOpportunities}
            currency={activeCurrency}
          />
        </>
      )}
    </div>
  );
}
