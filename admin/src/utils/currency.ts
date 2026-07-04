export const CURRENCY_CODE = 'SYP';
export const CURRENCY_SYMBOL = 'ل.س';
export const CURRENCY_LOCALE = 'ar-SY';

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString(CURRENCY_LOCALE)} ${CURRENCY_SYMBOL}`;
}
