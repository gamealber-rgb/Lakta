import api from './api';
import type { User, UserRole } from '@/types/auth';

export interface UsersListParams {
  skip?: number;
  limit?: number;
  role?: UserRole;
  is_active?: boolean;
  search?: string;
}

export interface AdminUserUpdatePayload {
  is_active?: boolean;
  role?: UserRole;
}

export const adminUsersService = {
  async list(params?: UsersListParams): Promise<User[]> {
    const response = await api.get<User[]>('/api/admin/users', { params });
    return response.data;
  },

  async getById(id: number): Promise<User> {
    const response = await api.get<User>(`/api/admin/users/${id}`);
    return response.data;
  },

  async update(id: number, data: AdminUserUpdatePayload): Promise<User> {
    const response = await api.patch<User>(`/api/admin/users/${id}`, data);
    return response.data;
  },

  async deactivate(id: number): Promise<User> {
    const response = await api.delete<User>(`/api/admin/users/${id}`);
    return response.data;
  },
};
