import apiClient from './api';
import type { ProductColorOption } from '@/utils/productVariants';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  originalPrice?: number;
  description?: string;
  store_id?: number | null;
  hasWarranty?: boolean;
  warrantyPeriod?: number;
  warrantyUnit?: 'months' | 'years';
  availableSizes?: string[];
  availableColors?: ProductColorOption[];
  inStock?: boolean;
  material?: string;
}

function mapProduct(raw: Record<string, unknown>): Product {
  return {
    id: raw.id as number,
    name: raw.name as string,
    price: raw.price as number,
    image: raw.image as string,
    category: raw.category as string,
    description: raw.description as string | undefined,
    originalPrice: (raw.original_price ?? raw.originalPrice) as number | undefined,
    store_id: (raw.store_id as number | null | undefined) ?? null,
    hasWarranty: Boolean(raw.has_warranty ?? raw.hasWarranty),
    warrantyPeriod: (raw.warranty_period ?? raw.warrantyPeriod) as number | undefined,
    warrantyUnit: (raw.warranty_unit ?? raw.warrantyUnit) as 'months' | 'years' | undefined,
    availableSizes: (raw.available_sizes ?? raw.availableSizes) as string[] | undefined,
    availableColors: (raw.available_colors ?? raw.availableColors) as ProductColorOption[] | undefined,
    material: raw.material as string | undefined,
    inStock: raw.in_stock !== undefined ? Boolean(raw.in_stock) : raw.inStock !== undefined ? Boolean(raw.inStock) : true,
  };
}

function mapProducts(data: unknown): Product[] {
  if (!Array.isArray(data)) return [];
  return data.map((item) => mapProduct(item as Record<string, unknown>));
}

export interface PopularProduct extends Product {
  view_count: number;
}

export interface BestSellingProduct extends Product {
  order_count: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

export interface ProductCreateData {
  name: string;
  price: number;
  image: string;
  category: string;
  description?: string;
  original_price?: number;
  has_warranty?: boolean;
  warranty_period?: number;
  warranty_unit?: 'months' | 'years';
  store_id?: number | null;
}

export interface OrderCreateData {
  product_id: number;
  quantity: number;
  total_price: number;
}

export interface Order {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  total_price: number;
  status: string;
  created_at: string;
}

export const productService = {
  getProducts: async (search?: string): Promise<Product[]> => {
    const url = search ? `/api/products?search=${encodeURIComponent(search)}` : '/api/products';
    const response = await apiClient.get(url);
    return mapProducts(response.data);
  },

  getProductsByCategory: async (category: string): Promise<Product[]> => {
    const response = await apiClient.get(`/api/products?category=${encodeURIComponent(category)}`);
    return mapProducts(response.data);
  },

  getProductsByCategories: async (categories: string[]): Promise<Product[]> => {
    const params = new URLSearchParams();
    categories.forEach((category) => params.append('category', category));
    const response = await apiClient.get(`/api/products?${params.toString()}`);
    return mapProducts(response.data);
  },

  getProductsByStore: async (storeId: number): Promise<Product[]> => {
    const response = await apiClient.get(`/api/products?store_id=${storeId}`);
    return mapProducts(response.data);
  },

  getProduct: async (id: number): Promise<Product> => {
    const response = await apiClient.get(`/api/products/${id}`);
    return mapProduct(response.data);
  },

  createProduct: async (product: ProductCreateData): Promise<Product> => {
    const response = await apiClient.post('/api/products', product);
    return mapProduct(response.data);
  },

  updateProduct: async (id: number, product: ProductCreateData): Promise<Product> => {
    const response = await apiClient.put(`/api/products/${id}`, product);
    return mapProduct(response.data);
  },

  deleteProduct: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/products/${id}`);
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/api/products/categories');
    return response.data;
  },

  getFeaturedProducts: async (): Promise<Product[]> => {
    const response = await apiClient.get('/api/products?featured=true');
    return mapProducts(response.data);
  },

  getNewArrivals: async (limit: number = 4): Promise<Product[]> => {
    const response = await apiClient.get(`/api/products?new_arrivals=true&limit=${limit}`);
    return mapProducts(response.data);
  },

  trackProductView: async (productId: number): Promise<void> => {
    await apiClient.post(`/api/products/${productId}/view`);
  },

  getPopularProducts: async (limit: number = 10): Promise<PopularProduct[]> => {
    const response = await apiClient.get(`/api/products/popular?limit=${limit}`);
    return mapProducts(response.data) as PopularProduct[];
  },

  getBestSellingProducts: async (limit: number = 10): Promise<BestSellingProduct[]> => {
    const response = await apiClient.get(`/api/products/best-selling?limit=${limit}`);
    return mapProducts(response.data) as BestSellingProduct[];
  },

  createOrder: async (order: OrderCreateData): Promise<Order> => {
    const response = await apiClient.post('/api/products/orders', order);
    return response.data;
  },
};
