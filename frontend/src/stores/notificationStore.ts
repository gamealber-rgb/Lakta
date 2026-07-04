import { create } from 'zustand';
import { notificationService } from '@/services/notificationService';

interface NotificationState {
  unreadCount: number;
  isLoading: boolean;
  fetchUnreadCount: () => Promise<void>;
  setUnreadCount: (count: number) => void;
  decrementUnread: () => void;
  clearUnread: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  unreadCount: 0,
  isLoading: false,

  fetchUnreadCount: async () => {
    try {
      set({ isLoading: true });
      const count = await notificationService.getUnreadCount();
      set({ unreadCount: count });
    } catch {
      // ignore when logged out or network error
    } finally {
      set({ isLoading: false });
    }
  },

  setUnreadCount: (count) => set({ unreadCount: count }),

  decrementUnread: () => {
    const current = get().unreadCount;
    set({ unreadCount: Math.max(0, current - 1) });
  },

  clearUnread: () => set({ unreadCount: 0 }),
}));
