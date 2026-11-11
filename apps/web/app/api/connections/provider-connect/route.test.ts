import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";
afterEach(() => vi.unstubAllGlobals());
describe("retired process-local provider credential intake", () => {
  it.each([GET, POST])("refuses before reading credentials or contacting any provider", async (handler) => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const response = handler();
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const body: unknown = await response.json();
    expect(body).toMatchObject({ error: "provider_credential_intake_retired" });
    expect(body).not.toHaveProperty("success");
    expect(body).not.toHaveProperty("connections");
    expect(fetch).not.toHaveBeenCalled();
  });
});
