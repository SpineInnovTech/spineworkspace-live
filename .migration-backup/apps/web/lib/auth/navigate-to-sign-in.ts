/** Start a fresh document so session-owned vendor and data caches are discarded. */
export function navigateToSignIn(): void {
  window.location.assign("/login");
}
