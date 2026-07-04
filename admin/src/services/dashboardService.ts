import api from './api';
import { adminOnlyEndpoints } from '@/config/apiEndpoints';
import type { DashboardStats } from '@/types/dashboard';

export const dashboardService = {
  async getStats(limit = 10): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>(adminOnlyEndpoints.dashboardStats, {      params: { limit },
    });
    return response.data;
  },
};
