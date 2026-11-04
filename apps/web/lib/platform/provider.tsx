"use client";

import React, { createContext, useContext } from "react";
import { PlatformClient, PlatformConfig } from "./api/client";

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
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return context;
}

interface PlatformProviderProps {
  children: React.ReactNode;
  gatewayUrl?: string;
}

/**
 * The Clerk-backed wiring this provider used to carry retired with
 * ADR-2026-11-03-01 (Neon Auth is the product login authority). No
 * Neon-Auth-backed PlatformClient is wired up yet, so consumers of
 * `usePlatform()` see this inert default context until one lands.
 */
export function PlatformProvider({ children }: PlatformProviderProps) {
  return (
    <PlatformContext.Provider
      value={{
        client: null,
        isReady: false,
        config: {
          token: process.env.NEXT_PUBLIC_SPINEWORKSPACE_API_TOKEN || "",
          tenantId: process.env.NEXT_PUBLIC_SPINEWORKSPACE_TENANT_ID || "",
        },
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}
