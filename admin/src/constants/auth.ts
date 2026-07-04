import type { UserRole } from '@/types/auth';

export const ADMIN_ACCESS_TOKEN_KEY = 'admin_access_token';
export const ADMIN_REFRESH_TOKEN_KEY = 'admin_refresh_token';

export const ALLOWED_ROLES: UserRole[] = ['admin', 'store_owner', 'mall_owner'];

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'لقطة - لوحة التحكم';
