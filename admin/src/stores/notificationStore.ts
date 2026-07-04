import { create } from 'zustand';
import { notificationService } from '@/services/notificationService';

interface NotificationState {
  unreadCount: number;
  fetchUnreadCount: () => Promise<void>;
  setUnreadCount: (count: number) => void;
  decrementUnread: () => void;
  clearUnread: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  unreadCount: 0,

  fetchUnreadCount: async () => {
    try {
      const count = await notificationService.getUnreadCount();
      set({ unreadCount: count });
    } catch {
      // ignore
    }
  },

  setUnreadCount: (count) => set({ unreadCount: count }),

  decrementUnread: () => {
    set({ unreadCount: Math.max(0, get().unreadCount - 1) });
  },

  clearUnread: () => set({ unreadCount: 0 }),
}));
