import api from './api';
import { productEndpoints, useAdminApi } from '@/config/apiEndpoints';
import type { Category } from '@/types/category';
import type { Product, ProductCreatePayload, ProductUpdatePayload } from '@/types/product';

export interface ProductsListParams {
  skip?: number;
  limit?: number;
  store_id?: number;
  category?: string;
  search?: string;
}

export const adminProductsService = {
  async list(params?: ProductsListParams): Promise<Product[]> {
    const response = await api.get<Product[]>(productEndpoints.base, { params });
    return response.data;
  },

  async getById(id: number): Promise<Product> {
    const response = await api.get<Product>(`${productEndpoints.base}/${id}`);
    return response.data;
  },

  async getCategories(): Promise<Category[]> {
    const response = await api.get<Category[]>(productEndpoints.categories);
    return response.data;
  },

  async create(data: ProductCreatePayload): Promise<Product> {
    const response = await api.post<Product>(productEndpoints.base, data);
    return response.data;
  },

  async update(id: number, data: ProductUpdatePayload): Promise<Product> {
    const url = `${productEndpoints.base}/${id}`;
    const response = useAdminApi
      ? await api.patch<Product>(url, data)
      : await api.put<Product>(url, data);
    return response.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`${productEndpoints.base}/${id}`);
  },
};
