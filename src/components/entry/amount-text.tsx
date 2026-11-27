import { CURRENCY_SYMBOL } from "@/lib/format-currency";
import { formatEntry } from "@/lib/amount-input";
import { cn } from "@/lib/cn";
import type { CurrencyCode } from "@/types/transaction";

type Props = { amount: string; currency: CurrencyCode; onToggleCurrency: () => void };

/** Large centered amount. Tapping the symbol switches USD / KHR. */
export function AmountText({ amount, currency, onToggleCurrency }: Props) {
  const text = formatEntry(amount);
  const size = text.length <= 7 ? "text-7xl" : text.length <= 10 ? "text-6xl" : "text-5xl";
  return (
    <div className="flex items-start justify-center gap-2 pt-2" aria-live="polite">
      <button
        type="button"
        onClick={onToggleCurrency}
        aria-label={`Currency ${currency}. Tap to switch`}
        className="mt-2 rounded-lg px-1 text-2xl font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {CURRENCY_SYMBOL[currency]}
      </button>
      <p
        className={cn(
          "font-semibold tabular-nums tracking-tighter",
          size,
          amount ? "text-ink" : "text-ink-faint",
        )}
      >
        {text}
      </p>
    </div>
  );
}
