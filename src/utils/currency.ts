import type { CurrencyCode } from '../types/fashion';

export interface CurrencyDefinition {
  code: CurrencyCode;
  symbol: string;
  label: string;
  shortLabel: string;
  locale: string;
  /** Approximate reference FX rate from 1 INR */
  rateFromINR: number;
  decimals: number;
}

export const DEFAULT_CURRENCY: CurrencyCode = 'INR';
export const CURRENCY_STORAGE_KEY = 'br_currency';

/**
 * Static reference exchange rates relative to canonical INR catalog pricing.
 * Checkout settlement totals remain anchored in INR on the server.
 */
export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyDefinition> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'Indian Rupee (INR)',
    shortLabel: 'INR ₹',
    locale: 'en-IN',
    rateFromINR: 1,
    decimals: 0,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'US Dollar (USD)',
    shortLabel: 'USD $',
    locale: 'en-US',
    rateFromINR: 0.0119,
    decimals: 2,
  },
  CAD: {
    code: 'CAD',
    symbol: 'CA$',
    label: 'Canadian Dollar (CAD)',
    shortLabel: 'CAD CA$',
    locale: 'en-US',
    rateFromINR: 0.0165,
    decimals: 2,
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    label: 'Australian Dollar (AUD)',
    shortLabel: 'AUD A$',
    locale: 'en-US',
    rateFromINR: 0.0182,
    decimals: 2,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'Euro (EUR)',
    shortLabel: 'EUR €',
    locale: 'en-IE',
    rateFromINR: 0.011,
    decimals: 2,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'British Pound (GBP)',
    shortLabel: 'GBP £',
    locale: 'en-GB',
    rateFromINR: 0.0094,
    decimals: 2,
  },
};

export const CURRENCY_LIST: CurrencyDefinition[] = [
  SUPPORTED_CURRENCIES.INR,
  SUPPORTED_CURRENCIES.USD,
  SUPPORTED_CURRENCIES.CAD,
  SUPPORTED_CURRENCIES.AUD,
  SUPPORTED_CURRENCIES.EUR,
  SUPPORTED_CURRENCIES.GBP,
];

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && value in SUPPORTED_CURRENCIES;
}

export function normalizeCurrency(value: unknown): CurrencyCode {
  return isSupportedCurrency(value) ? value : DEFAULT_CURRENCY;
}

export function convertFromINR(amountInr: number, currency: CurrencyCode): number {
  const safeAmount = Number.isFinite(amountInr) ? amountInr : 0;
  const def = SUPPORTED_CURRENCIES[normalizeCurrency(currency)];
  if (def.code === 'INR') {
    return Math.round(safeAmount);
  }
  const factor = 10 ** def.decimals;
  return Math.round(safeAmount * def.rateFromINR * factor) / factor;
}

export function formatCurrency(amountInr: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  const def = SUPPORTED_CURRENCIES[normalizeCurrency(currency)];
  const converted = convertFromINR(amountInr, def.code);
  return new Intl.NumberFormat(def.locale, {
    style: 'currency',
    currency: def.code,
    minimumFractionDigits: def.decimals,
    maximumFractionDigits: def.decimals,
  }).format(converted);
}

export function formatCurrencyCompact(
  amountInr: number,
  currency: CurrencyCode = DEFAULT_CURRENCY
): string {
  const def = SUPPORTED_CURRENCIES[normalizeCurrency(currency)];
  const converted = Math.round(convertFromINR(amountInr, def.code));
  return new Intl.NumberFormat(def.locale, {
    style: 'currency',
    currency: def.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(converted);
}

export function formatCurrencyRange(
  minInr: number,
  maxInr: number,
  currency: CurrencyCode = DEFAULT_CURRENCY
): string {
  return `${formatCurrencyCompact(minInr, currency)}–${formatCurrencyCompact(maxInr, currency)}`;
}
