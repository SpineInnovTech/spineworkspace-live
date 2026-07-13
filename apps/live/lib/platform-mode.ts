/**
 * Platform Mode Resolver
 *
 * Determines whether the app uses mock data (local API routes) or a remote
 * Platform backend. Controlled by the PLATFORM_MODE environment variable.
 *
 * - "mock"  → all requests route to /api/platform/v1/* (Next.js API routes)
 * - "remote" → requests route to the configured PLATFORM_API_URL
 */

export type PlatformMode = "mock" | "remote";

/**
 * Returns the current platform mode from environment.
 * Defaults to "mock" if PLATFORM_MODE is not set.
 */
export function getPlatformMode(): PlatformMode {
  const raw = process.env.PLATFORM_MODE;
  if (raw === "remote") return "remote";
  return "mock";
}

/**
 * Returns the base URL for Platform API calls.
 * - mock:  /api/platform/v1 (relative, same-origin Next.js API)
 * - remote: value of PLATFORM_API_URL env var
 */
export function getPlatformBaseUrl(): string {
  if (getPlatformMode() === "remote") {
    return (
      process.env.PLATFORM_API_URL || "http://localhost:3000/api/platform/v1"
    );
  }
  return "/api/platform/v1";
}

/**
 * Check if running in mock mode (useful in client components via NEXT_PUBLIC_*).
 * Note: for server-side code, prefer getPlatformMode() directly.
 */
export function isMockMode(): boolean {
  return getPlatformMode() === "mock";
}
