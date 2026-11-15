/** Session cookies changed: start a fresh document so prior tenant UI state is discarded. */
export function completeSessionNavigation(returnTo: string): void {
  const target = new URL(returnTo, window.location.origin);
  window.location.replace(target.origin === window.location.origin
    ? `${target.pathname}${target.search}${target.hash}` : "/workspace");
}
