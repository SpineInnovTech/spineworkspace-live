// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { InvitationEntry } from "./invitation-entry";
const deps = vi.hoisted(() => ({ end: vi.fn(), signOut: vi.fn() }));
vi.mock("./auth-hero-shell", () => ({
  AuthHeroShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/lib/spineworkspace/auth", () => ({ endSession: deps.end }));
vi.mock("@/lib/auth/neon-client", () => ({
  getNeonAuthClient: () => ({ auth: { signOut: deps.signOut } }),
}));
const fetcher = vi.fn(),
  review = {
    ok: true,
    principalId: "invited-user",
    challenge: "browser-challenge",
    invitation: {
      id: "mem",
      tenantId: "tenant-a",
      tenantName: "Invited organization",
      email: "invited@example.test",
      role: "member",
      accepted: false,
      reviewHash: "a".repeat(64),
    },
  };
beforeEach(() => {
  window.history.replaceState(null, "", "/invitations/accept");
  fetcher.mockReset();
  vi.stubGlobal("fetch", fetcher);
  deps.end.mockReset();
  deps.signOut.mockReset().mockResolvedValue({ error: null });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("scrubs invitation fragment before sending private preparation and requires explicit acceptance", async () => {
  window.history.replaceState(
    null,
    "",
    "/invitations/accept#invitation=private-fixture-token&next=%2Fauth%2Fplatform%3Ftarget%3Dintegrations"
  );
  fetcher.mockImplementation(async (path: string) => {
    expect(window.location.hash).toBe("");
    return Response.json(path.endsWith("prepare") ? { ok: true } : review);
  });
  render(<InvitationEntry />);
  await screen.findByRole("button", { name: "Accept invitation" });
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toMatchObject({
    token: "private-fixture-token",
  });
  expect(fetcher.mock.calls[1][1]).not.toHaveProperty("method");
  expect(
    screen.getByRole("link", { name: "Sign in with the invited email" }).getAttribute("href")
  ).toBe("/login?next=%2Finvitations%2Faccept");
});
it("sends exact displayed review and removes stale content when owner reports change", async () => {
  fetcher
    .mockResolvedValueOnce(Response.json(review))
    .mockResolvedValueOnce(Response.json({ error: "invitation_changed" }, { status: 409 }));
  render(<InvitationEntry />);
  fireEvent.click(await screen.findByRole("button", { name: "Accept invitation" }));
  await screen.findByRole("alert");
  expect(screen.queryByRole("button", { name: "Accept invitation" })).toBeNull();
  expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({
    challenge: review.challenge,
    principalId: review.principalId,
    reviewHash: review.invitation.reviewHash,
    confirm: true,
  });
});
it("wrong email shows recovery without an acceptance button", async () => {
  fetcher.mockResolvedValue(Response.json({ error: "invitation_email_mismatch" }, { status: 403 }));
  render(<InvitationEntry />);
  expect((await screen.findByRole("alert")).textContent).toContain("does not match");
  expect(screen.queryByRole("button", { name: "Accept invitation" })).toBeNull();
  expect(screen.getByRole("button", { name: "Switch account" })).toBeDefined();
});
it("switch-account waits for serialized provider sign-out and reports uncertainty", async () => {
  fetcher.mockResolvedValue(Response.json({ error: "invitation_email_mismatch" }, { status: 403 }));
  deps.end.mockImplementation(async (options: { signOutIdentity: () => Promise<void> }) => {
    await options.signOutIdentity();
    throw new Error("fixture-signout-unconfirmed");
  });
  render(<InvitationEntry />);
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: "Switch account" }));
  await waitFor(() => expect(deps.signOut).toHaveBeenCalledOnce());
  await screen.findByRole("alert");
  expect(deps.end).toHaveBeenCalledOnce();
});
