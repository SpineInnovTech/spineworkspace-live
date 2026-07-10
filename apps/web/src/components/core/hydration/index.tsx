/**
 * HydrationFabric — context provider that makes workspace projection context
 * available to the component tree. Thin wrapper until the full Spine projection
 * pipeline is wired; passes initialContext straight through.
 */
import { createContext, useContext, type ReactNode } from "react";

export interface HydrationContext {
  domain: string;
  role: string;
  department?: string;
  userName?: string;
  connectedApps?: string[];
  tenantId?: string;
}

const HydrationCtx = createContext<HydrationContext>({
  domain: "bizops",
  role: "sales",
});

export function HydrationFabric({
  initialContext,
  children,
}: {
  initialContext: HydrationContext;
  children: ReactNode;
}) {
  return (
    <HydrationCtx.Provider value={initialContext}>
      {children}
    </HydrationCtx.Provider>
  );
}

export function useHydrationContext(): HydrationContext {
  return useContext(HydrationCtx);
}
