import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from '@/config/app';

/** Formats an amount stored in minor units (cents) for display. */
export function formatMoney(
  minorUnits: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE,
) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(
    minorUnits / 100,
  );
}

/** Splits a formatted amount so the UI can style the decimals separately. */
export function splitMoney(
  minorUnits: number,
  currency?: string,
  locale?: string,
) {
  const text = formatMoney(minorUnits, currency, locale);
  const dot = text.lastIndexOf('.');
  return dot === -1
    ? { whole: text, decimals: '' }
    : { whole: text.slice(0, dot), decimals: text.slice(dot) };
}
