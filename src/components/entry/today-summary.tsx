import { formatCurrency } from "@/lib/format-currency";
import type { CurrencyCode } from "@/types/transaction";

type Props = { spent: Record<CurrencyCode, number> };

/** Today's expenses per currency (no exchange rate is applied). */
export function TodaySummary({ spent }: Props) {
  const parts = (Object.keys(spent) as CurrencyCode[]).filter((c) => spent[c] > 0);
  return (
    <p className="mt-5 flex flex-wrap items-baseline justify-center gap-x-3 text-sm text-ink-soft">
      <span>Spent today</span>
      {parts.length === 0 ? (
        <span className="font-semibold text-ink">{formatCurrency(0, "USD")}</span>
      ) : (
        parts.map((c) => (
          <span key={c} className="font-semibold text-ink">
            {formatCurrency(spent[c], c)}
          </span>
        ))
      )}
    </p>
  );
}
