import { clearSession } from "@/lib/spineworkspace/auth";

/** Clears platform session state and navigates to the sign-in door. */
export function runPlatformSignOut(mockSignOut?: () => void): void {
  clearSession();
  mockSignOut?.();
  window.location.href = "/login";
}
