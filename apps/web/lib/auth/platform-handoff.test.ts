import { expect, it } from "vitest";
import { consoleLoginDestination, platformConsoleDestination, platformHandoffPath } from "./platform-handoff";

it("maps the connections target onto the control-plane My Connections view", () => {
  const path = "/auth/platform?target=connections";
  expect(platformHandoffPath(path)).toBe(path);
  expect(platformConsoleDestination(path, "https://console.fixture.test", true)).toBe(
    "https://console.fixture.test/integrate?view=connections",
  );
});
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

it("builds the Console sign-in URL that restores a bounded readiness return", () => {
  expect(consoleLoginDestination("/readiness", "https://console.fixture.test", true)).toBe(
    "https://console.fixture.test/login?next=%2Freadiness"
  );
  expect(consoleLoginDestination("/readiness?step=connectors", "http://localhost:3013", false)).toBe(
    "http://localhost:3013/login?next=%2Freadiness%3Fstep%3Dconnectors"
  );
});
it.each([
  undefined,
  null,
  "",
  "/",
  "//evil.test/readiness",
  "/login",
  "/unknown/readiness",
  "/govern?token=secret",
  "/readiness#token=secret",
  "https://evil.test/readiness",
])("rejects an unbounded sign-up return %s", (path) => {
  expect(consoleLoginDestination(path, "https://console.fixture.test", true)).toBeNull();
});
it("requires a clean configured Console origin and keeps HTTP to nonproduction loopback", () => {
  for (const origin of [
    undefined,
    "http://external.example",
    "https://user:secret@console.test",
    "https://console.test/other",
    "https://console.test?next=evil",
    "javascript:alert(1)",
  ]) {
    expect(consoleLoginDestination("/readiness", origin, false)).toBeNull();
  }
  expect(consoleLoginDestination("/readiness", "http://localhost:3013", true)).toBeNull();
  expect(consoleLoginDestination("/readiness", "http://localhost:3013", false)).toBe(
    "http://localhost:3013/login?next=%2Freadiness"
  );
});
