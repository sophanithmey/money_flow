"use client";

import { formatCurrency } from "@/lib/format-currency";
import { iconMap } from "@/lib/icon-map";
import { cn } from "@/lib/cn";
import type { CategoryHabit, PaymentMethodHabit } from "@/types/insights";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  topCategories: CategoryHabit[];
  paymentBreakdown: PaymentMethodHabit[];
  currency: CurrencyCode;
};

export function SpendingHabitsSection({
  topCategories,
  paymentBreakdown,
  currency,
}: Props) {
  return (
    <section aria-labelledby="insights-habits-heading" className="flex flex-col gap-3">
      <h2
        id="insights-habits-heading"
        className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
      >
        Spending Habits
      </h2>

      {/* Top categories */}
      <div className="rounded-card bg-surface p-4">
        <p className="mb-3 text-sm font-semibold text-ink">Top categories</p>

        {topCategories.length === 0 ? (
          <p className="py-4 text-center text-xs text-ink-soft">
            No expenses recorded this month yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {topCategories.slice(0, 5).map((cat) => {
              const Icon = iconMap[cat.icon] ?? iconMap["shapes"];
              return (
                <li key={cat.categoryId ?? "uncategorized"} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        cat.color,
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">
                          {cat.name}
                        </p>
                        <p className="shrink-0 text-sm font-bold text-ink">
                          {formatCurrency(cat.amount, currency)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-ink-soft">
                        <span>
                          {cat.count} txn{cat.count === 1 ? "" : "s"}
                        </span>
                        <span>{cat.percentage}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-ink transition-all"
                      style={{ width: `${Math.max(cat.percentage, 3)}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Payment method breakdown */}
      <div className="rounded-card bg-surface p-4">
        <p className="mb-3 text-sm font-semibold text-ink">Payment methods</p>

        {paymentBreakdown.length === 0 ? (
          <p className="py-4 text-center text-xs text-ink-soft">
            No payment method activity this month yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {paymentBreakdown.map((pm) => {
              const Icon = iconMap[pm.icon] ?? iconMap["wallet"];
              return (
                <li
                  key={pm.paymentMethodId ?? "unassigned"}
                  className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5"
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full",
                      pm.color,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {pm.name}
                    </p>
                    <p className="text-[11px] text-ink-soft">
                      {pm.count} txn{pm.count === 1 ? "" : "s"} · {pm.percentage}%
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-ink">
                    {formatCurrency(pm.amount, currency)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
