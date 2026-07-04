import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import {
  notificationService,
  type Notification,
} from '@/services/notificationService';
import { useNotificationStore } from '@/stores/notificationStore';
import { StickyHeader } from '@/components/layouts';
import { useToast } from '@/components/ui';

const TYPE_LABELS: Record<string, string> = {
  order_received: 'طلب',
  payment_pending: 'دفع',
  payment_completed: 'دفع',
  payment_failed: 'دفع',
  payment_reminder: 'تذكير',
  order_status_updated: 'طلب',
  price_drop: 'عرض',
  new_order: 'طلب',
};

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'الآن';
  if (minutes < 60) return `منذ ${minutes} د`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} ي`;
}

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { success } = useToast();
  const { setUnreadCount, decrementUnread, clearUnread } = useNotificationStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.list({ limit: 50 });
      setNotifications(data.items);
      setUnreadCount(data.unread_count);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      try {
        await notificationService.markRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, is_read: true } : n))
        );
        decrementUnread();
      } catch {
        // continue navigation
      }
    }

    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      clearUnread();
      success('تم تعليم جميع الإشعارات كمقروءة', 'تم');
    } catch {
      // ignore
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div>
      <StickyHeader
        title="الإشعارات"
        icon={<Bell className="w-5 h-5 text-light-heading dark:text-dark-heading" />}
      />

      <div className="px-4 py-4 space-y-4">
        {unreadCount > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleMarkAllRead()}
              disabled={markingAll}
              className="flex items-center gap-1.5 text-sm font-medium text-[#6EE7E7] hover:opacity-80 disabled:opacity-50"
            >
              {markingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCheck className="h-4 w-4" />
              )}
              <span>تعليم الكل كمقروء</span>
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#6EE7E7]" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="mx-auto mb-4 h-12 w-12 text-light-icon dark:text-dark-heading opacity-40" />
            <p className="text-light-secondaryText dark:text-dark-text">لا توجد إشعارات بعد</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <button
                  type="button"
                  onClick={() => void handleNotificationClick(notification)}
                  className={`w-full rounded-xl border p-4 text-right transition-colors ${
                    notification.is_read
                      ? 'border-light-border bg-light-bg dark:border-dark-border dark:bg-dark-bg'
                      : 'border-[#6EE7E7]/40 bg-[#6EE7E7]/5 dark:border-[#6EE7E7]/30 dark:bg-[#6EE7E7]/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="rounded-full bg-light-border px-2 py-0.5 text-[10px] font-medium text-light-secondaryText dark:bg-dark-border dark:text-dark-text">
                          {TYPE_LABELS[notification.type] ?? 'إشعار'}
                        </span>
                        {!notification.is_read && (
                          <span className="h-2 w-2 rounded-full bg-[#6EE7E7]" />
                        )}
                      </div>
                      <p className="font-semibold text-light-heading dark:text-dark-heading">
                        {notification.title}
                      </p>
                      <p className="mt-1 text-sm text-light-text dark:text-dark-text line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="mt-2 text-xs text-light-secondaryText dark:text-dark-text">
                        {formatRelativeTime(notification.created_at)}
                      </p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
