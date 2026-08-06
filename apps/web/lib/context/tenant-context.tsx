'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Tenant } from '@/lib/data/types';
import { getDataProvider } from '@/lib/data';

interface TenantContextType {
  tenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children, initialTenant }: { children: React.ReactNode; initialTenant?: Tenant | null }) {
  const [tenant, setTenant] = useState<Tenant | null>(initialTenant || null);
  const [isLoading, setIsLoading] = useState(!initialTenant);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialTenant) {
      setTenant(initialTenant);
      setIsLoading(false);
      return;
    }

    const loadTenant = async () => {
      try {
        // Get tenant slug from window location (subdomain)
        const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
        const parts = hostname.split('.');
        const subdomain = parts.length > 2 ? parts[0] : null;

        if (!subdomain || subdomain === 'localhost' || subdomain === 'app') {
          setError('No tenant context found');
          setIsLoading(false);
          return;
        }

        // Load tenant from DataProvider
        const provider = getDataProvider();
        const loadedTenant = await provider.tenants.getBySlug(subdomain);

        if (!loadedTenant) {
          setError(`Tenant not found: ${subdomain}`);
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
  }, [initialTenant]);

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
