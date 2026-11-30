"use client";

import { formatCurrency } from "@/lib/format-currency";
import type { SubscriptionCostSummary } from "@/types/subscription";

type Props = {
  summaries: SubscriptionCostSummary[];
};

export function SubscriptionSummary({ summaries }: Props) {
  const activeSummaries = summaries.filter((s) => s.activeCount > 0);
  const display = activeSummaries.length > 0 ? activeSummaries : [summaries[0]];

  return (
    <div className="flex flex-col gap-2.5">
      {display.map((s) => (
        <div key={s.currency} className="grid grid-cols-2 gap-3">
          <div className="rounded-card bg-pastel-lavender p-4">
            <p className="text-xs text-ink-soft">
              Monthly commitments ({s.currency})
            </p>
            <p className="mt-1 text-lg font-bold text-ink">
              {formatCurrency(s.monthlyEquivalentMinor, s.currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              {s.activeCount} active subscription{s.activeCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-card bg-pastel-sky p-4">
            <p className="text-xs text-ink-soft">
              Yearly projection ({s.currency})
            </p>
            <p className="mt-1 text-lg font-bold text-ink">
              {formatCurrency(s.yearlyEquivalentMinor, s.currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-soft">
              Commitments only
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
