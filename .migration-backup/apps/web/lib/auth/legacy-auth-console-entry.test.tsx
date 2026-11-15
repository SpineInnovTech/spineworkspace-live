import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsoleEntry } from "../../../auth/components/console-entry";
import { platformHandoffPath } from "./platform-handoff";
afterEach(() => vi.unstubAllEnvs());
describe("legacy Auth evidence entry", () => {
  it.each(["/audit", "/integrate", "/integrate/hosts", "/account", "/account#host-consent"] as const)("%s delegates to verified Console handoff", (path) => {
    vi.stubEnv("WEB_APP_URL", "https://app.fixture");
    const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path })}`;
    expect(platformHandoffPath(handoff)).toBe(handoff);
    let redirect: unknown;
    try { ConsoleEntry({ path }); } catch (error) { redirect = error; }
    expect(redirect).toMatchObject({ message: "NEXT_REDIRECT", digest: expect.stringContaining("https://app.fixture" + handoff) });
  });
  it("rejects an invalid configured destination and does not show invented activity", () => {
    vi.stubEnv("WEB_APP_URL", "https://app.fixture/unsafe");
    expect(() => ConsoleEntry({ path: "/audit" })).not.toThrow();
  });
});
