import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useFavoritesStore } from '@/stores/favoritesStore';

const POLL_INTERVAL_MS = 30_000;

/** Poll unread notification count while the user is authenticated. */
export function useNotificationPolling() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetchUnreadCount = useNotificationStore((s) => s.fetchUnreadCount);

  useEffect(() => {
    if (!isAuthenticated) return;

    void fetchUnreadCount();
    void useFavoritesStore.getState().syncToServer();
    const interval = setInterval(() => {
      void fetchUnreadCount();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isAuthenticated, fetchUnreadCount]);
}
