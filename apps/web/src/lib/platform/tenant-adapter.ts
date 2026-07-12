import type { TenantContext, TenantAdapter } from './request-types';

const canonicalTenantId = 'iw-customer-zero';

export const tenantAdapter: TenantAdapter = {
  async resolveTenant(_raw?: string | null): Promise<TenantContext> {
    const rawValue =
      typeof document !== 'undefined'
        ? document.cookie.split('; ').find(row => row.startsWith('x-tenant-id='))?.split('=')[1] ?? canonicalTenantId
        : canonicalTenantId;
    return { canonicalTenantId, rawValue, resolved: rawValue === canonicalTenantId };
  },

  async tenantId(): Promise<string> {
    const resolved = await this.resolveTenant();
    return resolved.canonicalTenantId;
  },
};
