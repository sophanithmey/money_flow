import { ArrowLeftRight, Check, Delete } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CurrencyCode } from "@/types/transaction";
import type { PadKey } from "@/lib/amount-input";

type Props = {
  currency: CurrencyCode;
  canSave: boolean;
  onPress: (key: PadKey) => void;
  onToggleCurrency: () => void;
  onSave: () => void;
};

const WHITE = "bg-white";
const KEY =
  "flex size-12 min-[360px]:size-14 items-center justify-center rounded-full text-2xl font-semibold shadow-key ring-1 ring-line " +
  "transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink " +
  "disabled:opacity-30 disabled:active:scale-100";

function NumKey({ k, onPress, disabled }: { k: PadKey; onPress: Props["onPress"]; disabled?: boolean }) {
  return (
    <button type="button" className={cn(KEY, WHITE)} disabled={disabled} onClick={() => onPress(k)}>
      {k}
    </button>
  );
}

/**
 * 5-column grid: digits on both sides, three action keys down the middle
 * (clear, currency switch, save).
 */
export function Keypad({ currency, canSave, onPress, onToggleCurrency, onSave }: Props) {
  const num = (k: PadKey) => <NumKey k={k} onPress={onPress} />;
  return (
    <section aria-label="Keypad" className="mt-4 rounded-card bg-surface px-2 py-5">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))_minmax(0,1.35fr)_repeat(2,minmax(0,1fr))] place-items-center gap-y-3">
        {num("1")}
        {num("2")}
        <button type="button" aria-label="Clear amount" onClick={() => onPress("clear")} className={cn(KEY, "bg-pastel-rose text-xl")}>
          C
        </button>
        {num("3")}
        {num("4")}

        {num("5")}
        {num("6")}
        <button
          type="button"
          aria-label={`Switch currency from ${currency}`}
          onClick={onToggleCurrency}
          className={cn(KEY, "bg-pastel-butter")}
        >
          <ArrowLeftRight className="size-6" />
        </button>
        {num("7")}
        {num("8")}

        {num("9")}
        {num("0")}
        <button
          type="button"
          aria-label="Save"
          disabled={!canSave}
          onClick={onSave}
          className={cn(
            "flex size-16 min-[360px]:size-[4.5rem] items-center justify-center rounded-full bg-brand text-white shadow-save",
            "transition-transform active:scale-95 active:bg-brand-dark",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2",
            "disabled:opacity-40 disabled:shadow-none disabled:active:scale-100",
          )}
        >
          <Check className="size-8" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          aria-label="Decimal point"
          disabled={currency === "KHR"}
          onClick={() => onPress(".")}
          className={cn(KEY, WHITE)}
        >
          .
        </button>
        <button type="button" aria-label="Delete last digit" onClick={() => onPress("backspace")} className={cn(KEY, WHITE)}>
          <Delete className="size-6" />
        </button>
      </div>
    </section>
  );
}
