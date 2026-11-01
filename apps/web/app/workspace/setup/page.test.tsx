// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const identity = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identity }));
vi.mock("@/components/onboarding/workspace-setup", () => ({
  WorkspaceSetup: (props: { nextPath: string; canManageProfile: boolean }) => (
    <div
      data-testid="setup"
      data-next={props.nextPath}
      data-owner={String(props.canManageProfile)}
    />
  ),
}));
import Page from "./page";
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const user = {
  tenantId: "org",
  userId: "person",
  membershipRole: "owner",
  workProfile: { role: "cs-manager", projectionId: "account-success" },
};
it.each(["https://foreign.test/", "//foreign.test/", "/workspace/setup?next=loop", undefined])(
  "rejects unsafe or circular return %s",
  async (next) => {
    identity.mockResolvedValue({ user });
    render(await Page({ searchParams: Promise.resolve({ next }) }));
    expect(screen.getByTestId("setup").getAttribute("data-next")).toBe("/workspace/my-work");
  }
);
it("preserves the original view and derives shared editing authority only from membership", async () => {
  identity.mockResolvedValue({ user: { ...user, membershipRole: "member" } });
  const next = "/workspace/work/account-success/accounts?account=one#notes";
  render(await Page({ searchParams: Promise.resolve({ next, role: "owner", tenantId: "other" }) }));
  expect(screen.getByTestId("setup").getAttribute("data-next")).toBe(next);
  expect(screen.getByTestId("setup").getAttribute("data-owner")).toBe("false");
});
it("does not render setup without verified membership and a saved personal profile", async () => {
  identity.mockResolvedValue({ user: null });
  expect(await Page({ searchParams: Promise.resolve({}) })).toBeNull();
});
