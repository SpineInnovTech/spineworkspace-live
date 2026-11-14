import { describe, expect, it } from "vitest";
import { CATALOG_READ, CONNECTIONS_READ, readAgeMs, readNotice, STALE_AFTER_MS } from "./read-state";
const error = (status: number, reason?: string) => Object.assign(new Error(String(status)), { status, reason });
describe("readNotice", () => {
  it("adds nothing to ready, empty, or pending reads", () => {
    expect(readNotice(CATALOG_READ, { state: "ready" }, undefined)).toBeNull();
    expect(readNotice(CONNECTIONS_READ, { state: "empty" }, undefined)).toBeNull();
    expect(readNotice(CONNECTIONS_READ, undefined, undefined)).toBeNull();
  });
  it("keeps session expiry, denial, and outage distinct", () => {
    expect(readNotice(CONNECTIONS_READ, undefined, error(401))?.title).toBe("Session expired");
    expect(readNotice(CONNECTIONS_READ, undefined, error(403, "Role denied."))).toEqual({ variant: "destructive", title: "Access denied", body: "Role denied." });
    expect(readNotice(CONNECTIONS_READ, undefined, error(503))?.title).toBe("Connections could not be checked");
  });
  it("preserves owner-declared states and reasons", () => {
    expect(readNotice(CATALOG_READ, { state: "not_configured" }, undefined)?.title).toBe("Not configured");
    expect(readNotice(CATALOG_READ, { state: "unverified" }, undefined)?.title).toBe("Unverified");
    expect(readNotice(CONNECTIONS_READ, { state: "partial", reason: "Region unavailable." }, undefined)?.body).toBe("Region unavailable.");
  });
  it("does not let cached ready data hide a failed read", () => {
    expect(readNotice(CONNECTIONS_READ, { state: "ready" }, error(500))?.title).toBe("Connections could not be checked");
  });
});
describe("readAgeMs", () => {
  const now=Date.parse("2026-10-25T12:00:00Z");
  it("marks reads older than five minutes", () => expect((readAgeMs("2026-10-25T11:54:00Z", now)??0)>STALE_AFTER_MS).toBe(true));
  it("does not invent an age", () => { expect(readAgeMs(undefined,now)).toBeNull(); expect(readAgeMs("bad",now)).toBeNull(); });
});
