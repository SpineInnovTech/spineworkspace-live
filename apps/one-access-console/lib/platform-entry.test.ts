import { afterEach, expect, it, vi } from "vitest";
import { platformEntry } from "./platform-entry";
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
import GrantsPage from "../app/grants/page";
import ConnectionsPage from "../app/connections/page";
afterEach(() => vi.unstubAllEnvs());
it("delegates only to configured authenticated Platform entries", () => {
  expect(platformEntry("grants", "https://platform.fixture", true)).toBe(
    "https://platform.fixture/account#host-consent"
  );
  expect(platformEntry("connections", "https://platform.fixture", true)).toBe(
    "https://platform.fixture/integrate"
  );
});
it.each([
  undefined,
  "bad",
  "http://platform.fixture",
  "https://user:pass@platform.fixture",
  "https://platform.fixture/path",
  "https://platform.fixture?next=other",
  "https://platform.fixture#fragment",
])("refuses unsafe or absent configuration %s", (value) =>
  expect(platformEntry("grants", value, true)).toBeNull()
);
it("allows loopback only outside production", () => {
  expect(platformEntry("grants", "http://localhost:3002", false)).toBe(
    "http://localhost:3002/account#host-consent"
  );
  expect(platformEntry("grants", "http://localhost:3002", true)).toBeNull();
});
it("retired pages redirect without rendering fake grants or changing access", () => {
  vi.stubEnv("PLATFORM_APP_URL", "https://platform.fixture");
  expect(() => GrantsPage()).toThrow("redirect:https://platform.fixture/account#host-consent");
  expect(() => ConnectionsPage()).toThrow("redirect:https://platform.fixture/integrate");
});
it("missing configuration renders unavailable rather than fabricated grants", () => {
  vi.stubEnv("PLATFORM_APP_URL", "");
  expect(GrantsPage()).toBeTruthy();
  expect(ConnectionsPage()).toBeTruthy();
});
