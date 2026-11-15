import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

type ConnectEvent = { type: string };
type ConnectWindow = { close(): void };
type ConnectOptions = { sessionToken: string; detectClosedAuthWindow: boolean; onEvent(event: ConnectEvent): void | Promise<void> };
type ConnectClient = { openConnectUI(options: ConnectOptions): ConnectWindow };

async function loadClient(): Promise<ConnectClient> {
  const { default: Nango } = await import("@nangohq/frontend");
  return new Nango();
}

/** A cancelled page lifetime must never open a late provider window. */
export async function openProviderConnect(input: {
  path: string;
  scope: string;
  body: Record<string, string>;
  signal: AbortSignal;
  onEvent(event: ConnectEvent): void | Promise<void>;
}, load: () => Promise<ConnectClient> = loadClient): Promise<ConnectWindow | null> {
  input.signal.throwIfAborted();
  const response = await fetch(input.path, {
    method: "POST", cache: "no-store", signal: AbortSignal.any([input.signal, AbortSignal.timeout(35_000)]),
    headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: input.scope },
    body: JSON.stringify(input.body),
  });
  if (input.signal.aborted) return null;
  const payload: unknown = await response.json();
  if (input.signal.aborted) return null;
  const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  if (!response.ok || typeof record.token !== "string" || record.token.length === 0) {
    throw new Error(typeof record.error === "string" ? record.error : "Could not start provider authorization.");
  }
  const client = await load();
  if (input.signal.aborted) return null;
  const window = client.openConnectUI({
    sessionToken: record.token,
    detectClosedAuthWindow: true,
    onEvent: (event) => { if (!input.signal.aborted) return input.onEvent(event); },
  });
  input.signal.addEventListener("abort", () => window.close(), { once: true });
  if (input.signal.aborted) window.close();
  return window;
}
