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
