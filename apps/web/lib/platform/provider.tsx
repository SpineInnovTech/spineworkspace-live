'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { PlatformClient, PlatformConfig } from './api/client';

interface PlatformContextType {
  client: PlatformClient | null;
  isReady: boolean;
  config: PlatformConfig | null;
}

const PlatformContext = createContext<PlatformContextType>({
  client: null,
  isReady: false,
  config: null,
});

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return context;
}

interface PlatformProviderProps {
  children: React.ReactNode;
  gatewayUrl?: string;
}

// Inner component that uses Clerk's useAuth — only rendered when Clerk is present
function PlatformProviderWithClerk({
  children,
  gatewayUrl,
}: PlatformProviderProps & { gatewayUrl: string }) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { useAuth } = require('@clerk/nextjs');
  const { user } = useAuth();
  const [client, setClient] = useState<PlatformClient | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_INTEGRATEWISE_API_TOKEN;
    const tenantId = process.env.NEXT_PUBLIC_INTEGRATEWISE_TENANT_ID;

    if (token && tenantId && user) {
      const config: PlatformConfig = {
        baseUrl: gatewayUrl,
        token,
        tenantId,
        userId: user.id,
        userRole: 'owner',
      };
      setClient(new PlatformClient(config));
      setIsReady(true);
    }
  }, [user, gatewayUrl]);

  return (
    <PlatformContext.Provider
      value={{
        client,
        isReady,
        config: {
          token: process.env.NEXT_PUBLIC_INTEGRATEWISE_API_TOKEN || '',
          tenantId: process.env.NEXT_PUBLIC_INTEGRATEWISE_TENANT_ID || '',
        },
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function PlatformProvider({
  children,
  gatewayUrl = 'https://gateway.dev.integratewise.ai/api/v1',
}: PlatformProviderProps) {
  const hasClerk = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (hasClerk) {
    return (
      <PlatformProviderWithClerk gatewayUrl={gatewayUrl}>
        {children}
      </PlatformProviderWithClerk>
    );
  }

  // No Clerk — provide an empty context so components don't crash
  return (
    <PlatformContext.Provider
      value={{
        client: null,
        isReady: false,
        config: {
          token: process.env.NEXT_PUBLIC_INTEGRATEWISE_API_TOKEN || '',
          tenantId: process.env.NEXT_PUBLIC_INTEGRATEWISE_TENANT_ID || '',
        },
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}
