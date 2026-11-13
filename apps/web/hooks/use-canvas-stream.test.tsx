// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCanvasStream } from "./use-canvas-stream";

class Stream {
  static instances: Stream[] = [];
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  close = vi.fn();
  listeners = new Map<string, (event: MessageEvent) => void>();
  constructor(public url: string) { Stream.instances.push(this); }
  addEventListener(type: string, callback: (event: MessageEvent) => void) { this.listeners.set(type, callback); }
  send(type: string, data: unknown) { this.listeners.get(type)?.(new MessageEvent(type, { data: JSON.stringify(data) })); }
}

beforeEach(() => { Stream.instances = []; vi.stubGlobal("EventSource", Stream); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Canvas stream lifecycle", () => {
  it("forwards actual invalidation and node updates and retains failure state", () => {
    const onEvent = vi.fn();
    const { result } = renderHook(() => useCanvasStream("sales", onEvent));
    const stream = Stream.instances[0];
    expect(stream.url).toBe("/api/canvas/stream?domain=sales");
    expect(result.current.status).toBe("connecting");
    act(() => stream.onopen?.());
    expect(result.current.isConnected).toBe(true);
    act(() => stream.send("invalidation", { tenant_id: "verified", entities: ["work"] }));
    act(() => stream.send("node_update", { node: { id: "authorized-record", status: "at-risk" } }));
    act(() => stream.send("projection.updated", { event: "projection.updated", source: "spine_outbox", projections: ["finance"] }));
    expect(onEvent.mock.calls.map(([event]) => event.type)).toEqual(["invalidation", "node_update", "projection.updated"]);
    expect(onEvent.mock.calls[1][0].data.node.id).toBe("authorized-record");
    act(() => stream.onerror?.());
    expect(result.current.status).toBe("disconnected");
    expect(result.current.isConnected).toBe(false);
  });

  it("closes the old domain stream and clears its connection/heartbeat when context changes", () => {
    const { result, rerender, unmount } = renderHook(({ domain }) => useCanvasStream(domain), { initialProps: { domain: "sales" } });
    const old = Stream.instances[0];
    act(() => { old.onopen?.(); old.send("ping", { ts: 42 }); });
    expect(result.current.lastPing).toBe(42);
    rerender({ domain: "finance" });
    expect(old.close).toHaveBeenCalledOnce();
    expect(result.current.status).toBe("connecting");
    expect(result.current.lastPing).toBeNull();
    expect(Stream.instances[1].url).toBe("/api/canvas/stream?domain=finance");
    unmount();
    expect(Stream.instances[1].close).toHaveBeenCalledOnce();
  });
});
