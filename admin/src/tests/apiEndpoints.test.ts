import { describe, it, expect, vi, afterEach } from 'vitest';

describe('apiEndpoints', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('uses legacy product paths by default', async () => {
    vi.stubEnv('VITE_USE_ADMIN_API', 'false');
    const { productEndpoints, useAdminApi } = await import('@/config/apiEndpoints');
    expect(useAdminApi).toBe(false);
    expect(productEndpoints.base).toBe('/api/products');
    expect(productEndpoints.categories).toBe('/api/products/categories');
  });

  it('uses admin product paths when flag is true', async () => {
    vi.stubEnv('VITE_USE_ADMIN_API', 'true');
    const { productEndpoints, useAdminApi } = await import('@/config/apiEndpoints');
    expect(useAdminApi).toBe(true);
    expect(productEndpoints.base).toBe('/api/admin/products');
  });
});
