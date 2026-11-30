"use client";

import { PiggyBank } from "lucide-react";
import { formatCurrency } from "@/lib/format-currency";
import type { SavingOpportunity } from "@/types/insights";
import type { CurrencyCode } from "@/types/transaction";

type Props = {
  opportunities: SavingOpportunity[];
  currency: CurrencyCode;
};

export function SavingOpportunitiesSection({
  opportunities,
  currency,
}: Props) {
  return (
    <section aria-labelledby="insights-savings-heading" className="flex flex-col gap-3">
      <h2
        id="insights-savings-heading"
        className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
      >
        Saving Opportunities
      </h2>

      {opportunities.length === 0 ? (
        <div className="rounded-card bg-surface p-4 text-center text-xs text-ink-soft">
          Add more transactions to unlock tailored budget and saving ideas.
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {opportunities.map((opp) => (
            <li
              key={opp.id}
              className="rounded-card bg-pastel-sage p-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-ink">
                  <PiggyBank className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{opp.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {opp.description}
                  </p>
                  {opp.suggestedMonthlyCap !== undefined && (
                    <p className="mt-2 inline-flex rounded-chip bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                      Suggested target:{" "}
                      {formatCurrency(opp.suggestedMonthlyCap, currency)}
                    </p>
                  )}
                  <p className="mt-2 text-[10px] text-ink-soft/80">
                    {opp.disclaimer}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
