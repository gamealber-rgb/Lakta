/**
 * API path configuration.
 * VITE_USE_ADMIN_API=false (default): legacy public routes secured with Bearer token.
 * VITE_USE_ADMIN_API=true: dedicated /api/admin/* routes.
 */
export const useAdminApi = import.meta.env.VITE_USE_ADMIN_API === 'true';

export const authEndpoints = {
  login: '/api/auth/login',
  logout: '/api/auth/logout',
  me: '/api/auth/me',
  refresh: '/api/auth/refresh',
} as const;

export const productEndpoints = {
  base: useAdminApi ? '/api/admin/products' : '/api/products',
  categories: '/api/products/categories',
} as const;

export const storeEndpoints = {
  base: useAdminApi ? '/api/admin/stores' : '/api/stores',
} as const;

export const adminOnlyEndpoints = {
  dashboardStats: '/api/admin/dashboard/stats',
  users: '/api/admin/users',
  orders: '/api/admin/orders',
  upload: '/api/admin/upload',
  exportOrders: '/api/admin/export/orders',
  exportProducts: '/api/admin/export/products',
} as const;
