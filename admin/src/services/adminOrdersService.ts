import api from './api';
import type { Order, OrderStatus } from '@/types/order';

export const adminOrdersService = {
  async list(skip = 0, limit = 50): Promise<Order[]> {
    const response = await api.get<Order[]>('/api/admin/orders', { params: { skip, limit } });
    return response.data;
  },

  async getById(id: number): Promise<Order> {
    const response = await api.get<Order>(`/api/admin/orders/${id}`);
    return response.data;
  },

  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    const response = await api.patch<Order>(`/api/admin/orders/${id}`, { status });
    return response.data;
  },
};
