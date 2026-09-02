// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { createIdempotencyKey, createTraceId, getCorrelationId, traceHeaders } from "./trace";

describe("trace propagation", () => {
  afterEach(() => {
    window.sessionStorage.clear();
  });

  it("creates unique trace ids per request", () => {
    const a = createTraceId();
    const b = createTraceId();
    expect(a).toMatch(/^trc_/);
    expect(b).toMatch(/^trc_/);
    expect(a).not.toBe(b);
  });

  it("returns a stable correlation id for the browser session", () => {
    const a = getCorrelationId();
    const b = getCorrelationId();
    expect(a).toMatch(/^cor_/);
    expect(a).toBe(b);
  });

  it("attaches trace and correlation headers to GET requests without an idempotency key", () => {
    const headers = traceHeaders("GET");
    expect(headers["x-trace-id"]).toMatch(/^trc_/);
    expect(headers["x-correlation-id"]).toMatch(/^cor_/);
    expect(headers["x-idempotency-key"]).toBeUndefined();
  });

  it("attaches an idempotency key to mutating requests", () => {
    const headers = traceHeaders("POST");
    expect(headers["x-idempotency-key"]).toMatch(/^idem_/);
    const another = traceHeaders("DELETE");
    expect(another["x-idempotency-key"]).not.toBe(headers["x-idempotency-key"]);
  });

  it("does not override caller-supplied idempotency keys", () => {
    const headers = traceHeaders("POST", { "X-Idempotency-Key": "idem_caller_supplied" });
    expect(headers["x-idempotency-key"]).toBe("idem_caller_supplied");
  });

  it("creates unique idempotency keys", () => {
    expect(createIdempotencyKey()).not.toBe(createIdempotencyKey());
  });
});
