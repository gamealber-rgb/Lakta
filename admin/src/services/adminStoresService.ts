import api from './api';
import { storeEndpoints, useAdminApi } from '@/config/apiEndpoints';
import type { Store, StoreCreatePayload, StoreUpdatePayload } from '@/types/store';

export const adminStoresService = {
  async list(skip = 0, limit = 100, search?: string): Promise<Store[]> {
    const response = await api.get<Store[]>(storeEndpoints.base, {
      params: { skip, limit, search: search || undefined },
    });
    return response.data;
  },

  async getById(id: number): Promise<Store> {
    const response = await api.get<Store>(`${storeEndpoints.base}/${id}`);
    return response.data;
  },

  async create(data: StoreCreatePayload): Promise<Store> {
    const response = await api.post<Store>(storeEndpoints.base, data);
    return response.data;
  },

  async update(id: number, data: StoreUpdatePayload): Promise<Store> {
    const url = `${storeEndpoints.base}/${id}`;
    const response = useAdminApi
      ? await api.patch<Store>(url, data)
      : await api.put<Store>(url, data);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`${storeEndpoints.base}/${id}`);
  },
};
