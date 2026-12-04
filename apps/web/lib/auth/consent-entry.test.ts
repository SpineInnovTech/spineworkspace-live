import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { consentReviewHandoff } from "./consent-entry";
beforeEach(() => {
  vi.stubEnv("WEB_APP_URL", "https://app.spineworkspace.com");
});
afterEach(() => vi.unstubAllEnvs());
it("keeps consent read-only and preserves an approved Work return", () => {
  const handoff = new URL(
    consentReviewHandoff(
      "/auth/platform?target=resume&path=%2Fintelligence%2Ftwin%3FworkId%3Dwork-1"
    ),
    "https://app.fixture"
  );
  const account = new URL(handoff.searchParams.get("path")!, "https://platform.fixture");
  expect(account.pathname).toBe("/account");
  expect(account.hash).toBe("#host-consent");
  expect(account.searchParams.get("returnTo")).toBe("/intelligence/twin?workId=work-1");
});
it("never turns client, scope or arbitrary redirect parameters into consent", () => {
  const value = consentReviewHandoff("https://evil.test?client_id=attacker&scope=admin");
  expect(value).not.toContain("attacker");
  expect(new URL(value, "https://app.fixture").searchParams.get("path")).toBe(
    "/account#host-consent"
  );
});
