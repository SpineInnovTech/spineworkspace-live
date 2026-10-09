import { describe, expect, it } from "vitest";
import worker from "./index";

const LOGS_DB = {
  prepare: () => ({
    bind: () => ({
      all: async () => ({ results: [{ script_name: "gateway", timestamp: "x", logs: "[]" }] }),
    }),
  }),
  batch: async () => {},
};

function env(serviceSecret?: string) {
  return { LOGS_DB, SERVICE_SECRET: serviceSecret } as never;
}

describe("telemetry fetch — fail-closed log reader", () => {
  it("rejects an unauthenticated read of /api/logs", async () => {
    const res = await worker.fetch(
      new Request("https://telemetry.test/api/logs?limit=10"),
      env("sekrit")
    );
    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ error: "Unauthorized. Log reads require the service secret." });
  });

  it("rejects a read with the wrong secret", async () => {
    const res = await worker.fetch(
      new Request("https://telemetry.test/api/logs", {
        headers: { "x-service-secret": "wrong" },
      }),
      env("sekrit")
    );
    expect(res.status).toBe(401);
  });

  it("fails closed when the worker itself has no secret configured", async () => {
    const res = await worker.fetch(
      new Request("https://telemetry.test/api/logs", {
        headers: { "x-service-secret": "anything" },
      }),
      env(undefined)
    );
    expect(res.status).toBe(401);
  });

  it("serves reads for the configured service secret", async () => {
    const res = await worker.fetch(
      new Request("https://telemetry.test/api/logs?script=gateway", {
        headers: { "x-service-secret": "sekrit" },
      }),
      env("sekrit")
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as Array<{ script_name: string }>;
    expect(body[0].script_name).toBe("gateway");
  });

  it("keeps the identity ping open", async () => {
    const res = await worker.fetch(new Request("https://telemetry.test/"), env(undefined));
    expect(res.status).toBe(200);
  });
});