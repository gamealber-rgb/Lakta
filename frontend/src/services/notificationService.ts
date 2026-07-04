import api from './api';

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  reference_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationListResponse {
  items: Notification[];
  unread_count: number;
}

export const notificationService = {
  async list(params?: { skip?: number; limit?: number; unread_only?: boolean }): Promise<NotificationListResponse> {
    const search = new URLSearchParams();
    if (params?.skip) search.set('skip', String(params.skip));
    if (params?.limit) search.set('limit', String(params.limit));
    if (params?.unread_only) search.set('unread_only', 'true');
    const qs = search.toString();
    const response = await api.get<NotificationListResponse>(
      `/api/notifications${qs ? `?${qs}` : ''}`
    );
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<{ unread_count: number }>('/api/notifications/unread-count');
    return response.data.unread_count;
  },

  async markRead(id: number): Promise<Notification> {
    const response = await api.patch<Notification>(`/api/notifications/${id}/read`);
    return response.data;
  },

  async markAllRead(): Promise<void> {
    await api.post('/api/notifications/read-all');
  },

  async syncFavorites(productIds: number[]): Promise<void> {
    await api.put('/api/favorites/sync', { product_ids: productIds });
  },
};
