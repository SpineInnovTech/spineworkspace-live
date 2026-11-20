/** Thin browser seams, so components that navigate stay testable. */
export function currentBrowserPath(): string {
  return window.location.pathname + window.location.search + window.location.hash;
}

export function replaceBrowserLocation(url: string): void {
  window.location.replace(url);
}
