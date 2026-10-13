import { describe, it, expect, vi } from "vitest";
import worker, { SyncSchedulerDO } from "./index";

describe("event-only connector sync", () => {
  it("disarms legacy alarm without scheduling a replacement or performing work", async () => {
    const storage = { deleteAlarm: vi.fn(async () => undefined), setAlarm: vi.fn() };
    const scheduler = new SyncSchedulerDO({ storage } as never);
    const response = await scheduler.fetch(new Request("https://do/disarm", { method: "POST" }));
    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ armed: false, status: "event_only" });
    await scheduler.alarm();
    expect(storage.deleteAlarm).toHaveBeenCalledTimes(2);
    expect(storage.setAlarm).not.toHaveBeenCalled();
  });

  it("retires the scheduler-arm HTTP endpoint and de-arms existing DO instance", async () => {
    const fetch = vi.fn(async () => new Response("gone", { status: 410 }));
    const response = await worker.fetch(
      new Request("https://sync.test.spineworkspace.com/scheduler/arm", { method: "POST" }),
      { SYNC_SCHEDULER: { idFromName: () => "global", get: () => ({ fetch }) } } as never,
      { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as never,
    );
    expect(response.status).toBe(410);
    expect((await response.json()).error).toBe("EVENT_ONLY_SYNC");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
