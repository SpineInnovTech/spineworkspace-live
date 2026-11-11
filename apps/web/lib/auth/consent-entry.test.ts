import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { consentReviewHandoff } from "./consent-entry";
import {
  platformInvitationUrl,
  platformSignInUrl,
  identityAuthorityState,
} from "../../../auth/lib/platform-entry";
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
it("carries invite token only in fragment and login carries only safe platform intent", () => {
  const url = new URL(
    platformInvitationUrl(
      "fixture-token",
      "/auth/platform?target=resume&path=%2Fintelligence%2Ftwin%3FworkId%3Dwork-1"
    )
  );
  expect(url.search).toBe("");
  expect(new URLSearchParams(url.hash.slice(1)).get("invitation")).toBe("fixture-token");
  expect(platformSignInUrl()).toContain(encodeURIComponent("/auth/platform?target=integrations"));
});
it("requires a valid canonical Web origin", () => {
  vi.stubEnv("WEB_APP_URL", "https://evil.test/path");
  expect(
    identityAuthorityState({
      WEB_APP_URL: "https://evil.test/path",
      NEON_AUTH_URL: "https://identity.fixture",
    }).configured
  ).toBe(false);
  expect(platformSignInUrl()).toBe("#identity-unavailable");
});
it("does not forward credential-bearing return URL", () => {
  expect(new URL(platformSignInUrl("/workspace?token=secret")).searchParams.get("next")).toBe(
    "/auth/platform?target=integrations"
  );
});

it("does not forward a credential-bearing return fragment", () => {
  expect(new URL(platformSignInUrl("/workspace#credential=private")).searchParams.get("next")).toBe(
    "/auth/platform?target=integrations"
  );
});
