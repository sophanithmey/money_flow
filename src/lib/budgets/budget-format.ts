import type { BudgetStatusLabel } from "@/types/budget";
import type { CurrencyCode } from "@/types/transaction";

export function parseBudgetAmount(
  value: string,
  currency: CurrencyCode,
): number | null {
  if (value.length > 18) return null;
  const isValid =
    currency === "USD"
      ? /^\d+(?:\.\d{1,2})?$/.test(value)
      : /^\d+$/.test(value);
  if (!isValid) return null;

  const amountMinor =
    currency === "USD"
      ? (() => {
          const [whole, fraction = ""] = value.split(".");
          return Number(
            BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0")),
          );
        })()
      : Number(BigInt(value));
  return Number.isSafeInteger(amountMinor) && amountMinor > 0
    ? amountMinor
    : null;
}

export function getBudgetStatusLabel(status: BudgetStatusLabel): string {
  switch (status) {
    case "healthy":
      return "Healthy";
    case "normal":
      return "Normal";
    case "near_limit":
      return "Near limit";
    case "exceeded":
      return "Exceeded";
    case "unbudgeted":
      return "No limit";
  }
}

export function getBudgetStatusClasses(status: BudgetStatusLabel): string {
  switch (status) {
    case "healthy":
      return "bg-pastel-mint text-ink";
    case "normal":
      return "bg-pastel-sky text-ink";
    case "near_limit":
      return "bg-pastel-butter text-ink";
    case "exceeded":
      return "bg-pastel-rose text-red-700";
    case "unbudgeted":
      return "bg-white text-ink-soft";
  }
}
