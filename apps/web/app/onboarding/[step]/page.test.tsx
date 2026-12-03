// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ identity: vi.fn() }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ cookie: "spine_entry_domain=account-success" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  // The rendered onboarding tree navigates client-side (DiscoverOnboarding), so the module needs
  // the hook surface, not just `redirect`. Omitting it failed the legacy-link recovery cases with a
  // mock error that read like a product defect.
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: state.identity }));
vi.mock("@/components/onboarding/onboarding-container", () => ({
  OnboardingContainer: ({ routeStep, nextPath }: { routeStep: string; nextPath: string }) => (
    <p data-testid="guided-container" data-step={routeStep} data-next={nextPath} />
  ),
}));
vi.mock("@/components/onboarding/discover-onboarding", () => ({
  DiscoverOnboarding: ({ entryDomain, nextPath, startSetup }: { entryDomain: string; nextPath: string; startSetup: boolean }) => (
    <p data-testid="automatic-entry" data-next={nextPath} data-setup={String(startSetup)}>
      {entryDomain}
    </p>
  ),
}));
import Page from "./page";
afterEach(cleanup);
const props = (query: Record<string, string>) => ({
  params: Promise.resolve({ step: "welcome" }),
  searchParams: Promise.resolve(query),
});
describe("server onboarding recovery", () => {
  it.each([
    ["content", "/workspace/work/content/dashboard"],
    ["personal", "/workspace/personal/notes"],
  ])("keeps %s on an expired session", async (domain, next) => {
    state.identity.mockResolvedValue({ status: 401, user: null });
    const url = `/login?${new URLSearchParams({ next, entry_domain: domain })}`;
    await expect(Page(props({ entry_domain: domain }))).rejects.toThrow(`REDIRECT:${url}`);
  });
  it("retains current Sales intent in a membership retry", async () => {
    state.identity.mockResolvedValue({ status: 503, user: null });
    render(await Page(props({ next: "/workspace/work/sales/dashboard" })));
    const retry = new URL(
      screen.getByRole("link", { name: "Retry" }).getAttribute("href")!,
      "https://app.test"
    );
    expect(retry.searchParams.get("entry_domain")).toBe("sales");
    expect(retry.searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
  });
});

it("resumes the saved solution without repeating preference questions", async () => {
  state.identity.mockResolvedValue({
    status: 200,
    user: {
      tenantId: "org",
      userId: "principal",
      needsTenantSelection: false,
      needsWorkProfile: false,
      workProfile: { role: "sales-rep", projectionId: "sales" },
    },
  });
  const next = "/workspace/work/sales/pipeline";
  render(await Page(props({ next })));
  expect(screen.getByTestId("automatic-entry").getAttribute("data-next")).toBe(next);
  expect(screen.getByTestId("automatic-entry").getAttribute("data-setup")).toBe("false");
});
it("retains setup when the requested solution differs from the saved profile", async () => {
  state.identity.mockResolvedValue({
    status: 200,
    user: {
      tenantId: "org",
      needsTenantSelection: false,
      needsWorkProfile: false,
      workProfile: { role: "sales-rep", projectionId: "sales" },
    },
  });
  render(await Page(props({ next: "/workspace/work/content/dashboard" })));
  expect(screen.getByText("content")).toBeTruthy();
});
/**
 * Since the seven-segment route contract (lib/onboarding/routes.ts), only `/onboarding/welcome`
 * admits automatically; every named step hands off to the guided container at that step. These cases
 * used to expect the automatic entry for every legacy segment, which the page stopped doing when the
 * segments gained a step mapping. The property they protect is unchanged: the requested destination
 * survives the hand-off.
 */
it.each(["identity", "organization", "discover", "connect", "review", "ready"])(
  "hands legacy %s links to the guided container with the original destination",
  async (step) => {
    state.identity.mockResolvedValue({
      status: 200,
      user: {
        tenantId: "org",
        needsTenantSelection: false,
        workProfile: { role: "sales-rep", projectionId: "sales" },
      },
    });
    const next = "/workspace/work/sales/pipeline";
    render(
      await Page({ params: Promise.resolve({ step }), searchParams: Promise.resolve({ next }) })
    );
    const container = screen.getByTestId("guided-container");
    expect(container.getAttribute("data-next")).toBe(next);
    expect(container.getAttribute("data-step")).toBeTruthy();
    expect(screen.queryByTestId("automatic-entry")).toBeNull();
  }
);
it("keeps a missing profile on the guided container for an old ready link", async () => {
  state.identity.mockResolvedValue({
    status: 200,
    user: { tenantId: "org", needsTenantSelection: false, workProfile: null },
  });
  const next = "/workspace/work/sales/pipeline";
  render(
    await Page({
      params: Promise.resolve({ step: "ready" }),
      searchParams: Promise.resolve({ next }),
    })
  );
  expect(screen.getByTestId("guided-container").getAttribute("data-next")).toBe(next);
  expect(screen.queryByTestId("automatic-entry")).toBeNull();
});
