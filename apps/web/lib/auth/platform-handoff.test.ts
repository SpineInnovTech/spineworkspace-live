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

it("resumes an exact Work review path and query only on the configured Console origin", () => {
  const path = "/govern/approvals/xpl_fixture?work=w1&filter=mine#review";
  const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path })}`;
  expect(platformHandoffPath(handoff)).toBe(handoff);
  expect(platformConsoleDestination(handoff, "https://console.fixture.test", true)).toBe(`https://console.fixture.test${path}`);
});
it("keeps customer administration on the configured Console and rejects credential-bearing returns", () => {
  const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path: "/admin" })}`;
  expect(platformConsoleDestination(handoff, "https://console.fixture.test", true)).toBe("https://console.fixture.test/admin");
  expect(platformHandoffPath(`/auth/platform?${new URLSearchParams({ target: "resume", path: "/admin?token=private" })}`)).toBeNull();
});
it.each(["//evil.test", "/\\evil.test", "/api/auth/logout", "/auth/platform", "/govern/../auth/logout", "/govern/%2e%2e/auth", "/govern?token=secret", "/govern?credential=secret", "/govern#token=secret", "/govern\n"])("rejects unsafe resumed destination %s", path => {
  const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path })}`;
  expect(platformHandoffPath(handoff)).toBeNull();
});
it("resumes the live Console frontend's /platform pages, with a provider filter, on the configured origin", () => {
  const path = "/platform/integrate/connections?provider=salesforce";
  const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path })}`;
  expect(platformHandoffPath(handoff)).toBe(handoff);
  expect(platformConsoleDestination(handoff, "https://console.fixture.test", true)).toBe(
    `https://console.fixture.test${path}`
  );
  for (const rejected of ["/platformx", "/platform/../admin", "/platform/x?token=abc"]) {
    const bad = `/auth/platform?${new URLSearchParams({ target: "resume", path: rejected })}`;
    expect(platformHandoffPath(bad)).toBeNull();
  }
});
