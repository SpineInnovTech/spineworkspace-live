import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  createPendingInvitation,
  pendingInvitation,
  invitationReturnTo,
  PENDING_INVITATION_COOKIE,
} from "./pending-invitation";
const headers = (value: string) => new Headers({ cookie: `${PENDING_INVITATION_COOKIE}=${value}` });
beforeEach(() => {
  vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-invitation-signing-key");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});
it("retains invitation and exact approved Work intent only in signed HttpOnly state", async () => {
  const path =
    "/auth/platform?target=resume&path=%2Fintelligence%2Ftwin%3FworkId%3Dwork-1%26personalActivationId%3Drun-1";
  const value = await createPendingInvitation("fixture-invite", path);
  expect(await pendingInvitation(headers(value))).toMatchObject({
    token: "fixture-invite",
    returnTo: path,
  });
});
it("requires an explicitly configured signer even outside production", async () => {
  vi.stubEnv("IW_ONBOARDING_SECRET", "");
  await expect(createPendingInvitation("fixture", null)).rejects.toThrow(
    "invitation_signing_not_configured"
  );
});
it("rejects tampered and expired state", async () => {
  vi.useFakeTimers();
  const value = await createPendingInvitation("fixture", null);
  expect(await pendingInvitation(headers(value + "x"))).toBeNull();
  vi.advanceTimersByTime(900001);
  expect(await pendingInvitation(headers(value))).toBeNull();
});
it.each([
  "https://evil.test",
  "//evil.test",
  "/auth/platform?target=resume&path=%2Fintelligence%2Ftwin%3Ftoken%3Dsecret",
  "/api/auth/session",
  "/workspace?token=private",
  "/workspace#credential=private",
  "/workspace?search=" + "x".repeat(2048),
  "/\\evil.test",
])("rejects unsafe return %s", (value) => {
  expect(invitationReturnTo(value)).toBe("/auth/platform?target=integrations");
});
it("bounds tokens", async () => {
  await expect(createPendingInvitation("x".repeat(513), null)).rejects.toThrow();
  await expect(createPendingInvitation("token with whitespace", null)).rejects.toThrow();
});
