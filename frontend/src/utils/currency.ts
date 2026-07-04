export const CURRENCY_CODE = 'SYP';
export const CURRENCY_SYMBOL = 'ل.س';
export const CURRENCY_LOCALE = 'ar-SY';

/** Minimum cart total for free shipping (Syrian Pound). */
export const FREE_SHIPPING_THRESHOLD = 500_000;

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString(CURRENCY_LOCALE)} ${CURRENCY_SYMBOL}`;
}

export function qualifiesForFreeShipping(cartTotal: number): boolean {
  return cartTotal >= FREE_SHIPPING_THRESHOLD;
}

export function remainingForFreeShipping(cartTotal: number): number {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);
}
