
export function formatMoney(
  amountMinor: number,
  currency: "USD" | "KHR",
) {
  const amount = currency === "USD"
    ? amountMinor / 100
    : amountMinor;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(amount);
}

export function toMinorUnits(
  value: string,
  currency: "USD" | "KHR",
) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("Enter a valid amount");
  }

  if (currency === "KHR" && !Number.isInteger(parsed)) {
    throw new Error("KHR amounts must be whole numbers");
  }

  return Math.round(parsed * (currency === "USD" ? 100 : 1));
}
