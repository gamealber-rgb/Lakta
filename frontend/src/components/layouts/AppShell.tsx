import React from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { FreeShippingBanner } from './FreeShippingBanner';
import { useCartStore } from '@/stores/cartStore';
import { useNotificationPolling } from '@/hooks/useNotificationPolling';

interface AppShellProps {
  children: React.ReactNode;
}

const HIDDEN_BANNER_PATHS = [
  '/profile',
  '/settings',
  '/settings/profile',
  '/settings/security',
  '/settings/appearance',
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const cartTotal = useCartStore((s) => s.getTotalPrice());
  useNotificationPolling();

  const hideBanner = HIDDEN_BANNER_PATHS.some(
    (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a]">
      {!hideBanner && <FreeShippingBanner cartTotal={cartTotal} />}

      <main className="pb-20">
        <div className="container mx-auto max-w-screen-xl px-3 sm:px-4 py-3 sm:py-4 md:py-6">{children}</div>
      </main>

      <BottomNav />
    </div>
  );
};
