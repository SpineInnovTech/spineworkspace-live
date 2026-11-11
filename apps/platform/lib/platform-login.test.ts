import { afterEach, expect, it, vi } from "vitest";
import { platformLoginUrl } from "./platform-login";
afterEach(() => vi.unstubAllEnvs());
it("replaces all competing return parameters with the bounded Console handoff", () => {
  const url = new URL(
    platformLoginUrl(
      "https://app.example/login?return=/workspace&returnTo=/other&next=/old&next=/older"
    )!
  );
  expect(url.searchParams.getAll("next")).toEqual(["/auth/platform?target=integrations"]);
  expect(url.searchParams.has("return")).toBe(false);
  expect(url.searchParams.has("returnTo")).toBe(false);
});
it("rejects unconfigured, credential-bearing, script and production loopback login targets", () => {
  vi.stubEnv("NODE_ENV", "production");
  for (const value of [
    null,
    "javascript:alert(1)",
    "http://localhost:3012/login",
    "https://user:pass@app.example/login",
  ])
    expect(platformLoginUrl(value)).toBeNull();
});
it("preserves the current Work review URL through the bounded Console handoff", () => {
  const current = "/govern/approvals/xpl_fixture?work=w1#review";
  const login = new URL(platformLoginUrl("https://app.example/login", current)!);
  expect(login.searchParams.get("next")).toBe(`/auth/platform?${new URLSearchParams({ target: "resume", path: current })}`);
});
it.each(["https://evil.test", "//evil.test", "/\\evil.test", "/govern\n", "/govern?token=secret", "/govern#token=secret"])("does not forward an unsafe browser return %s", path => {
  expect(new URL(platformLoginUrl("https://app.example/login", path)!).searchParams.get("next")).toBe("/auth/platform?target=integrations");
});
