import { clearSession } from "@/lib/spineworkspace/auth";

const AUTH_ORIGIN =
  process.env.NEXT_PUBLIC_AUTH_ORIGIN ?? "https://auth.spineworkspace.com";

/** Clears platform session state and navigates to the sign-in door. */
export function runPlatformSignOut(mockSignOut?: () => void): void {
  clearSession();
  mockSignOut?.();
  const loginUrl = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID
    ? `${AUTH_ORIGIN.replace(/\/$/, "")}/login`
    : "/login";
  window.location.href = loginUrl;
}
