import { afterEach, expect, it, vi } from "vitest";
import { openProviderConnect } from "./open-provider-connect";

afterEach(() => vi.unstubAllGlobals());

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

const input = (controller: AbortController) => ({
  path: "/api/v1/integration-manager/hubspot-authorization", scope: "displayed-workspace",
  body: {}, signal: controller.signal, onEvent: vi.fn(),
});

it("never opens a late authorization response after navigating away", async () => {
  const response = deferred<Response>();
  const fetcher = vi.fn((_input: RequestInfo | URL, _init?: RequestInit) => response.promise);
  vi.stubGlobal("fetch", fetcher);
  const controller = new AbortController();
  const load = vi.fn();
  const pending = openProviderConnect(input(controller), load);
  controller.abort();
  response.resolve(Response.json({ token: "old-workspace-session" }));
  expect(await pending).toBeNull();
  expect(fetcher.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(fetcher.mock.calls[0]?.[1]?.signal?.reason).toBe(controller.signal.reason);
  expect(load).not.toHaveBeenCalled();
});

it("never opens a late client import after a workspace change", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ token: "old-workspace-session" })));
  const controller = new AbortController();
  const started = deferred<void>();
  const client = { openConnectUI: vi.fn(() => ({ close: vi.fn() })) };
  const loading = deferred<typeof client>();
  const pending = openProviderConnect(input(controller), () => { started.resolve(); return loading.promise; });
  await started.promise;
  controller.abort();
  loading.resolve(client);
  expect(await pending).toBeNull();
  expect(client.openConnectUI).not.toHaveBeenCalled();
});

it("closes an open provider window and ignores its events when its page lifetime ends", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ token: "current-workspace-session" })));
  const controller = new AbortController();
  const options = input(controller);
  const close = vi.fn();
  let onEvent: ((event: { type: string }) => void | Promise<void>) | undefined;
  await openProviderConnect(options, async () => ({
    openConnectUI: (config) => { onEvent = config.onEvent; return { close }; },
  }));
  controller.abort();
  await onEvent?.({ type: "connect" });
  expect(close).toHaveBeenCalledOnce();
  expect(options.onEvent).not.toHaveBeenCalled();
});
