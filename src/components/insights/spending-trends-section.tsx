"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/cn";
import type {
  DailyPatternPoint,
  WeekdayVsWeekend,
  WeeklySpendPoint,
} from "@/types/insights";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  weeklyTrends: WeeklySpendPoint[];
  dailyPatterns: DailyPatternPoint[];
  weekdayVsWeekend: WeekdayVsWeekend;
  currency: CurrencyCode;
};

export function SpendingTrendsSection({
  weeklyTrends,
  dailyPatterns,
  weekdayVsWeekend,
  currency,
}: Props) {
  const hasWeeklyData = weeklyTrends.some((w) => w.amount > 0);
  const maxDailyAvg = Math.max(
    ...dailyPatterns.map((d) => d.averageAmount),
    1,
  );

  return (
    <section aria-labelledby="insights-trends-heading" className="flex flex-col gap-3">
      <h2
        id="insights-trends-heading"
        className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
      >
        Spending Trends
      </h2>

      {/* Weekly spending chart */}
      <div className="rounded-card bg-surface p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="text-sm font-semibold text-ink">Weekly spending</p>
          <span className="text-[11px] text-ink-soft">Last 5 weeks</span>
        </div>

        {!hasWeeklyData ? (
          <p className="py-8 text-center text-xs text-ink-soft">
            Not enough weekly data yet.
          </p>
        ) : (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyTrends}
                margin={{ top: 6, right: 4, left: 4, bottom: 0 }}
              >
                <XAxis
                  dataKey="weekLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#52525b", fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(37, 99, 255, 0.06)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as WeeklySpendPoint;
                    return (
                      <div className="rounded-2xl border border-line bg-white px-3 py-2 shadow-sm">
                        <p className="text-[11px] text-ink-soft">
                          {item.dateFrom} – {item.dateTo}
                        </p>
                        <p className="text-sm font-bold text-ink">
                          {formatCurrency(item.amount, currency)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="#2563ff"
                  radius={[8, 8, 8, 8]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Daily spending patterns (Mon-Sun) */}
      <div className="rounded-card bg-surface p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="text-sm font-semibold text-ink">Daily pattern</p>
          <span className="text-[11px] text-ink-soft">30-day daily avg</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {dailyPatterns.map((day) => {
            const pct = Math.round((day.averageAmount / maxDailyAvg) * 100);
            const isWeekend = day.dayIndex === 0 || day.dayIndex === 6;
            return (
              <div
                key={day.dayIndex}
                className="flex flex-col items-center gap-1.5"
                title={`${day.dayLabel}: ${formatCurrency(day.averageAmount, currency)} avg`}
              >
                <div className="flex h-20 w-full items-end justify-center rounded-xl bg-white p-1">
                  <div
                    className={cn(
                      "w-full rounded-lg transition-all",
                      day.averageAmount === 0
                        ? "h-1 bg-line"
                        : isWeekend
                          ? "bg-pastel-peach"
                          : "bg-pastel-sky",
                    )}
                    style={{
                      height:
                        day.averageAmount === 0
                          ? "4px"
                          : `${Math.max(pct, 14)}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-ink-soft">
                  {day.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekday vs Weekend comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-card bg-pastel-sky p-4">
          <p className="text-xs text-ink-soft">Weekday avg / day</p>
          <p className="mt-1 text-base font-bold text-ink">
            {formatCurrency(weekdayVsWeekend.weekdayAvgPerDay, currency)}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft">
            Total {formatCurrency(weekdayVsWeekend.weekdayTotal, currency)}
          </p>
        </div>
        <div className="rounded-card bg-pastel-peach p-4">
          <p className="text-xs text-ink-soft">Weekend avg / day</p>
          <p className="mt-1 text-base font-bold text-ink">
            {formatCurrency(weekdayVsWeekend.weekendAvgPerDay, currency)}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft">
            Total {formatCurrency(weekdayVsWeekend.weekendTotal, currency)}
          </p>
        </div>
      </div>
    </section>
  );
}
