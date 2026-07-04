export type UserRole = 'customer' | 'store_owner' | 'mall_owner' | 'admin';

export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  avatar?: string;
  created_at: string;
  last_login?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
