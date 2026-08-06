'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Tenant } from '@/lib/data/types';
import { getDataProvider } from '@/lib/data';
import { headers } from 'next/headers';

interface TenantContextType {
  tenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTenant = async () => {
      try {
        // Get tenant slug from header (injected by middleware)
        const headerList = await headers();
        const tenantSlug = headerList.get('x-tenant-slug');

        if (!tenantSlug) {
          setError('No tenant context found');
          setIsLoading(false);
          return;
        }

        // Load tenant from DataProvider
        const provider = getDataProvider();
        const loadedTenant = await provider.tenants.getBySlug(tenantSlug);

        if (!loadedTenant) {
          setError(`Tenant not found: ${tenantSlug}`);
        } else {
          setTenant(loadedTenant);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load tenant context'
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadTenant();
  }, []);

  return (
    <TenantContext.Provider value={{ tenant, isLoading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): Tenant | null {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context.tenant;
}

export function useTenantContext() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenantContext must be used within TenantProvider');
  }
  return context;
}
