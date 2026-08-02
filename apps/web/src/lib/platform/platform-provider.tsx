/**
 * PlatformProvider — React context that provides the Platform client to all components.
 *
 * Supports mock/remote mode interchangeability without component rewrites.
 *
 * Usage:
 *   <PlatformProvider mode="mock">
 *     <App />
 *   </PlatformProvider>
 *
 *   // In any component:
 *   const { platform } = usePlatform();
 *   const entities = await platform.getEntities({ type: "account" });
 */

import React, { createContext, useContext, useMemo } from "react";
import { SpinePlatform } from "./spine-platform";
import { mockPlatform } from "./mock-adapter";
import type { Platform } from "./types";

// ─── Types ─────────────────────────────────────────────────────────────────

export type PlatformMode = "mock" | "remote";

interface PlatformContextValue {
  platform: Platform;
  mode: PlatformMode;
}

// ─── Context ───────────────────────────────────────────────────────────────

const PlatformContext = createContext<PlatformContextValue | null>(null);

// ─── Provider ──────────────────────────────────────────────────────────────

interface PlatformProviderProps {
  mode?: PlatformMode;
  children: React.ReactNode;
}

export function PlatformProvider({
  mode = "mock",
  children,
}: PlatformProviderProps) {
  const value = useMemo<PlatformContextValue>(() => {
    const platform = mode === "mock" ? mockPlatform : SpinePlatform;
    return { platform, mode };
  }, [mode]);

  return (
    <PlatformContext.Provider value={value}>
      {children}
    </PlatformContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────────

/**
 * usePlatform — Access the Platform client from any component.
 * Throws if used outside a PlatformProvider.
 */
export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a <PlatformProvider>");
  }
  return ctx;
}

/**
 * usePlatformMode — Returns just the current mode ("mock" | "remote").
 * Useful for debug banners or conditional UI.
 */
export function usePlatformMode(): PlatformMode {
  const { mode } = usePlatform();
  return mode;
}
