import { expect, it } from "vitest";
import { platformConsoleDestination, platformHandoffPath } from "./platform-handoff";

it.each(["integrations", "marketplace"])(
  "maps only the fixed %s target to a configured Console origin",
  (target) => {
    const path = `/auth/platform?target=${target}`;
    expect(platformHandoffPath(path)).toBe(path);
    expect(platformConsoleDestination(path, "https://console.fixture.test", true)).toBe(
      `https://console.fixture.test/integrate${target === "marketplace" ? "/marketplace" : ""}`
    );
  }
);
it.each([
  "/auth/platform",
  "/auth/platform?target=integrations&target=marketplace",
  "/auth/platform?target=integrations&next=https://evil.test",
  "/auth/platform?target=https://evil.test",
  "/auth/platform?target=integrations#secret",
  "//evil.test/auth/platform?target=integrations",
  "/auth\\platform?target=integrations",
  "/auth/platform?target=%69ntegrations",
])("rejects ambiguous or arbitrary handoff %s", (path) => {
  expect(platformHandoffPath(path)).toBeNull();
});
it("requires a valid configured origin and limits plain HTTP to nonproduction loopback", () => {
  const path = "/auth/platform?target=integrations";
  for (const origin of [
    undefined,
    "http://external.example",
    "https://user:secret@console.test",
    "https://console.test/other",
    "https://console.test?next=evil",
    "javascript:alert(1)",
  ])
    expect(platformConsoleDestination(path, origin, false)).toBeNull();
  expect(platformConsoleDestination(path, "http://localhost:3013", true)).toBeNull();
  expect(platformConsoleDestination(path, "http://localhost:3013", false)).toBe(
    "http://localhost:3013/integrate"
  );
});
