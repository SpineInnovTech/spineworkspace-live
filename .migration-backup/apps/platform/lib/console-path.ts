/**
 * Browser requests and hard navigation do not inherit Next's basePath like
 * next/link and redirect() do. Keep them inside this Console's mount point.
 * This public value is injected by next.config.mjs, never an identity input.
 */
export function consoleBasePath(): string {
  return process.env.NEXT_PUBLIC_CONSOLE_BASE_PATH || "";
}

export function consolePath(path: string): string {
  const base = consoleBasePath();
  if (base && (path === base || path.startsWith(`${base}/`) || path.startsWith(`${base}?`))) return path;
  return `${base}${path}`;
}

export function withoutConsoleBasePath(pathname: string): string {
  const base = consoleBasePath();
  return base && (pathname === base || pathname.startsWith(`${base}/`))
    ? pathname.slice(base.length) || "/"
    : pathname;
}
