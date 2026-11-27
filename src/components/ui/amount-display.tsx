import { splitMoney } from "@/lib/format-money";
import { cn } from "@/lib/cn";

type AmountDisplayProps = {
  /** Amount in minor units (cents). */
  value: number;
  label: string;
  currency?: string;
  className?: string;
};

/** The hero number: large, tight, with muted decimals. */
export function AmountDisplay({ value, label, currency, className }: AmountDisplayProps) {
  const { whole, decimals } = splitMoney(value, currency);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="text-amount sm:text-amount-lg tabular-nums" aria-label={`${whole}${decimals}`}>
        {whole}
        <span className="text-ink-faint">{decimals}</span>
      </p>
    </div>
  );
}
