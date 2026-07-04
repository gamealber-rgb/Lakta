import React from 'react';
import { Truck } from 'lucide-react';
import {
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  qualifiesForFreeShipping,
} from '@/utils/currency';

interface FreeShippingBannerProps {
  cartTotal?: number;
}

export const FreeShippingBanner: React.FC<FreeShippingBannerProps> = ({ cartTotal = 0 }) => {
  const isQualified = qualifiesForFreeShipping(cartTotal);
  const message = isQualified
    ? 'مبروك! الشحن مجاني على طلبك'
    : `الشحن مجاني لأي طلب يزيد عن ${formatPrice(FREE_SHIPPING_THRESHOLD)}`;

  return (
    <div
      className={`overflow-hidden border-b ${
        isQualified
          ? 'border-green-500/30 bg-green-600 dark:bg-green-700'
          : 'border-[#6EE7E7]/30 bg-gradient-to-r from-[#6EE7E7] to-[#A78BFA]'
      }`}
    >
      <div className="flex items-center gap-2 py-2.5">
        <div className="flex shrink-0 items-center justify-center pl-3">
          <Truck className="h-4 w-4 text-white" />
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap text-sm font-medium text-white">
            <span className="mx-8 inline-block">{message}</span>
            <span className="mx-8 inline-block">{message}</span>
            <span className="mx-8 inline-block">{message}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
