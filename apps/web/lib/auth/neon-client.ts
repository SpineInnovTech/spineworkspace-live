"use client";

import { createAuthClient } from "@neondatabase/auth";
import { BetterAuthReactAdapter } from "@neondatabase/auth/react/adapters";

export function neonAuthPublicUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_NEON_AUTH_URL?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function neonAuthConfigured(): boolean {
  return neonAuthPublicUrl() !== null;
}

type NeonBrowserClient = ReturnType<typeof createNeonBrowserClient>;

let browserClient: NeonBrowserClient | null = null;

function createNeonBrowserClient(url: string) {
  // Keep Neon's managed session adapter; workspace data stays behind Gateway.
  return { auth: createAuthClient(url, { adapter: BetterAuthReactAdapter() }) };
}

export function getNeonAuthClient(): NeonBrowserClient | null {
  const url = neonAuthPublicUrl();
  if (!url) return null;
  browserClient ??= createNeonBrowserClient(url);
  return browserClient;
}
