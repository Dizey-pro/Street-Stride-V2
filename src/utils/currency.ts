import { CurrencyCode } from '../types/store';

const RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  ZAR: { symbol: 'R', rate: 18.2 },
  GBP: { symbol: '£', rate: 0.79 },
};

export function formatPrice(amountUsd: number, currency: CurrencyCode): string {
  const { symbol, rate } = RATES[currency];
  const converted = Math.round(amountUsd * rate);
  return `${symbol}${converted.toLocaleString('en-US')}`;
}
