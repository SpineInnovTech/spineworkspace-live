// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const boundary = vi.hoisted(() => ({
  replace: vi.fn(),
  identity: vi.fn(),
  incoming: new Headers({ cookie: "spine_entry_domain=account-success; DS=fixture" }),
}));
vi.mock("next/headers", () => ({ headers: async () => boundary.incoming }));
vi.mock("next/navigation", () => ({
  useRouter: () => boundary,
  useSearchParams: () => new URLSearchParams(),
  redirect: (url: string) => {
    throw new Error(url);
  },
}));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: boundary.identity }));
import Index from "./page";
import Step from "./[step]/page";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it("keeps a saved Sales profile through generic index and welcome despite an old Account Success cookie", async () => {
  const next = "/workspace/my-work";
  await expect(Index({ searchParams: Promise.resolve({ next }) })).rejects.toThrow(
    "/onboarding/welcome?next=%2Fworkspace%2Fmy-work"
  );
  const profile = { role: "sales-rep", projectionId: "sales" };
  boundary.identity.mockResolvedValue({
    status: 200,
    user: { tenantId: "org", workProfile: profile },
  });
  const fetcher = vi.fn(async (url: string) =>
    url.endsWith("/state")
      ? Response.json({ state: { profileReady: true, profile: { department: "sales" } } })
      : Response.json({ availableWorkRoles: ["sales-rep", "cs-manager"], workProfile: profile })
  );
  vi.stubGlobal("fetch", fetcher);
  render(
    await Step({
      params: Promise.resolve({ step: "welcome" }),
      searchParams: Promise.resolve({ next }),
    })
  );
  await waitFor(() => expect(boundary.replace).toHaveBeenCalledWith(next));
  expect(fetcher.mock.calls.map((call) => call[0])).toEqual([
    "/api/onboarding/start-workspace?mode=entry",
    "/api/onboarding/state",
  ]);
});

it("returns a bare onboarding host to onboarding after sign-in, not to My Work", async () => {
  await expect(Index({ searchParams: Promise.resolve({}) })).rejects.toThrow(
    "/onboarding/welcome?next=%2Fonboarding%2Fwelcome"
  );
});
