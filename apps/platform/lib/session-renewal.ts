import type { BrowserSessionBridge } from "@spineworkspace/sdk/browser-session";

let active: BrowserSessionBridge | null = null;
export function registerConsoleSessionBridge(bridge: BrowserSessionBridge): () => void {
  active = bridge;
  return () => { if (active === bridge) active = null; };
}

/** Shared cookies are mutated only after the canonical auth origin drains renewal. */
export async function endConsoleSession(): Promise<void> {
  if (!active) throw new Error("session_owner_unavailable");
  await active.logout();
}

/** Server configuration only; a request parameter never selects the session owner. */
export function sessionOwnerOrigin(configured: string | null): string | null {
  if (!configured) return null;
  try {
    const url = new URL(configured);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) return null;
    return url.origin;
  } catch { return null; }
}
