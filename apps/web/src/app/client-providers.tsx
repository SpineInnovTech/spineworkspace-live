"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AuthProvider } from "@/contexts/auth-context";

/**
 * Client boundary for interactive modules.
 * Route ownership belongs entirely to Next.js App Router.
 * BrowserRouter has been removed — all routing uses next/navigation.
 */
export function ClientProviders({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="min-h-screen bg-background" aria-busy="true" />;
  }

  return <AuthProvider>{children}</AuthProvider>;
}
