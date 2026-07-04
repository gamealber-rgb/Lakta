import { FREE_SHIPPING_THRESHOLD } from './currency';

export function formatWarranty(period: number, unit: 'months' | 'years'): string {
  if (unit === 'years') {
    if (period === 1) return 'ضمان سنة واحدة';
    if (period === 2) return 'ضمان سنتين';
    return `ضمان ${period} سنوات`;
  }
  if (period === 1) return 'ضمان شهر واحد';
  if (period === 2) return 'ضمان شهرين';
  return `ضمان ${period} أشهر`;
}

export function getFreeShippingMessage(cartTotal: number): string {
  if (cartTotal >= FREE_SHIPPING_THRESHOLD) {
    return 'الشحن مجاني على طلبك';
  }
  const remaining = FREE_SHIPPING_THRESHOLD - cartTotal;
  return `أضف منتجات بقيمة ${remaining.toLocaleString('ar-SY')} ل.س للحصول على شحن مجاني`;
}
