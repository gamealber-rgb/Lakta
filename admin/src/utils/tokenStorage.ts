import {
  ADMIN_ACCESS_TOKEN_KEY,
  ADMIN_REFRESH_TOKEN_KEY,
} from '@/constants/auth';

/** Storefront keys — must never be used by the admin panel */
export const STOREFRONT_TOKEN_KEYS = ['access_token', 'refresh_token'] as const;

export const adminTokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
  },

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, refreshToken);
  },

  clearTokens(): void {
    localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
    localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
  },

  hasAccessToken(): boolean {
    return !!this.getAccessToken();
  },

  /** Dev guard: admin and storefront tokens must not coexist on the same origin */
  assertSeparatedFromStorefront(): void {
    if (!import.meta.env.DEV) return;
    const collision = STOREFRONT_TOKEN_KEYS.some((key) => localStorage.getItem(key));
    if (collision) {
      console.warn(
        '[admin] Storefront tokens detected on this origin. Deploy admin on a separate subdomain/path from the shop.'
      );
    }
  },
};
