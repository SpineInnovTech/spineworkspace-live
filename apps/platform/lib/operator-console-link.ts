import type { NavGroup } from './navigation-catalog';

/** A location only. The Console resolves its own credential and operator grant. */
export function operatorConsoleUrl(value: string | undefined): string | null {
  if (!value || value !== value.trim() || !/^https?:\/\//i.test(value) || /[\\\x00-\x20\x7f?#]/.test(value)) return null;
  const authority = value.match(/^https?:\/\/([^/]+)/i)?.[1];
  if (!authority || authority.includes('@')) return null;
  try {
    const url = new URL(value);
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) return null;
    if (url.username || url.password || url.search || url.hash) return null;
    url.pathname = `${url.pathname.replace(/\/+$/, '')}/overview`;
    return url.toString();
  } catch { return null; }
}

/** No tenant, workspace, session, credential, or customer role crosses this link. */
export function operatorConsoleNavigation(value: string | undefined): NavGroup | null {
  const route = operatorConsoleUrl(value);
  return route ? {
    id: 'platform-console', label: 'Platform Console', route,
    icon: 'terminal', defaultOpen: false, destinations: [], surface: "internal-control", module: "shared",
  } : null;
}
