import type { CurrencyCode } from '@/types/transaction';

export const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  USD: '$',
  KHR: '៛',
};

/** Formats minor units (USD cents, KHR riel) for display. */
export function formatCurrency(minor: number, currency: CurrencyCode): string {
  if (currency === 'KHR')
    return `${CURRENCY_SYMBOL.KHR}${minor.toLocaleString('en-US')}`;
  return `${CURRENCY_SYMBOL.USD}${(minor / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
