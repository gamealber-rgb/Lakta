import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import {
  notificationService,
  type Notification,
} from '@/services/notificationService';
import { useNotificationStore } from '@/stores/notificationStore';
import { Button } from '@/components/ui/Button';

const TYPE_LABELS: Record<string, string> = {
  new_order: 'طلب جديد',
  payment_completed: 'دفعة',
  order_status_updated: 'طلب',
};

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'الآن';
  if (minutes < 60) return `منذ ${minutes} د`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `منذ ${hours} س`;
  return `منذ ${Math.floor(hours / 24)} ي`;
}

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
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

  const handleClick = async (notification: Notification) => {
    if (!notification.is_read) {
      try {
        await notificationService.markRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, is_read: true } : n))
        );
        decrementUnread();
      } catch {
        // continue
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
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-6 w-6 text-slate-700" />
          <h1 className="text-2xl font-bold text-slate-900">الإشعارات</h1>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => void handleMarkAllRead()} disabled={markingAll}>
            <CheckCheck className="ms-1.5 h-4 w-4" />
            تعليم الكل كمقروء
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
          <Bell className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="text-slate-500">لا توجد إشعارات بعد</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <button
                type="button"
                onClick={() => void handleClick(notification)}
                className={`w-full rounded-xl border p-4 text-right transition-colors ${
                  notification.is_read
                    ? 'border-slate-200 bg-white'
                    : 'border-teal-200 bg-teal-50/50'
                }`}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {TYPE_LABELS[notification.type] ?? 'إشعار'}
                  </span>
                  {!notification.is_read && <span className="h-2 w-2 rounded-full bg-teal-500" />}
                </div>
                <p className="font-semibold text-slate-900">{notification.title}</p>
                <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {formatRelativeTime(notification.created_at)}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
