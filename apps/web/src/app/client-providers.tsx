"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "@/contexts/auth-context";

/**
 * Transitional client boundary for legacy interactive modules.
 *
 * Route ownership belongs to Next's App Router. Keep this boundary around
 * legacy views only, so native App Router pages can remain server-rendered.
 * BrowserRouter persists temporarily while existing Workbench components move
 * from react-router hooks to next/navigation incrementally.
 */
export function ClientProviders({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="min-h-screen bg-background" aria-busy="true" />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  );
}
