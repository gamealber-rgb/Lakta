import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  ADMIN_ACCESS_TOKEN_KEY,
  ADMIN_REFRESH_TOKEN_KEY,
} from '@/constants/auth';
import { adminTokenStorage, STOREFRONT_TOKEN_KEYS } from '@/utils/tokenStorage';

describe('adminTokenStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('uses admin_* keys only', () => {
    adminTokenStorage.setTokens('access-abc', 'refresh-xyz');
    expect(localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY)).toBe('access-abc');
    expect(localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY)).toBe('refresh-xyz');
    expect(STOREFRONT_TOKEN_KEYS).not.toContain(ADMIN_ACCESS_TOKEN_KEY);
  });

  it('clears admin tokens on logout', () => {
    adminTokenStorage.setTokens('a', 'r');
    adminTokenStorage.clearTokens();
    expect(adminTokenStorage.hasAccessToken()).toBe(false);
  });

  it('warns in dev when storefront tokens exist', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('access_token', 'shop-token');
    adminTokenStorage.assertSeparatedFromStorefront();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
