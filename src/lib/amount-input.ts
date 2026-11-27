import type { CurrencyCode } from "@/types/transaction";

export type PadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "." | "backspace" | "clear";

const MAX_INTEGER_DIGITS: Record<CurrencyCode, number> = { USD: 7, KHR: 10 };

/** Pure keypad reducer: current entry string + key -> next entry string. */
export function applyKey(value: string, key: PadKey, currency: CurrencyCode): string {
  if (key === "clear") return "";
  if (key === "backspace") return value.slice(0, -1);

  if (key === ".") {
    if (currency === "KHR" || value.includes(".")) return value;
    return `${value || "0"}.`;
  }

  const [integer, decimals] = value.split(".");
  if (decimals !== undefined) return decimals.length >= 2 ? value : value + key;
  if (integer === "0") return key; // replace the leading zero
  if (integer.length >= MAX_INTEGER_DIGITS[currency]) return value;
  return value + key;
}

/** Keeps an entry valid when the currency changes (KHR has no decimals). */
export function normalizeForCurrency(value: string, currency: CurrencyCode): string {
  if (currency === "KHR") return value.split(".")[0];
  return value;
}

/** USD -> cents, KHR -> whole riel. */
export function toMinor(value: string, currency: CurrencyCode): number {
  const n = Number(value || "0");
  if (Number.isNaN(n)) return 0;
  return currency === "USD" ? Math.round(n * 100) : Math.trunc(n);
}

/** Entry string with thousands separators, keeping typed decimals as-is. */
export function formatEntry(value: string): string {
  if (!value) return "0";
  const [integer, decimals] = value.split(".");
  const grouped = Number(integer).toLocaleString("en-US");
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}
