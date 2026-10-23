import { afterEach, describe, expect, it, vi } from "vitest";
const identity = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`REDIRECT:${path}`); } }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identity.read }));
vi.mock("@/app/(onboarding)/onboarding/_components/onboarding-container", () => ({ OnboardingContainer: () => null }));
vi.mock("@/app/(onboarding)/onboarding/_components/discover-onboarding", () => ({ DiscoverOnboarding: () => null }));
import OnboardingStepPage from "./page";
afterEach(() => vi.clearAllMocks());

describe("onboarding session recovery", () => {
  it("passes the existing membership separately from the organization label", async () => {
    identity.read.mockResolvedValue({ status: 200, user: {
      userId: "user-1", tenantId: "tenant-private-42", name: "Example", email: "example@example.com",
      workProfile: { role: "sales-rep", organization: "Example organization" },
    } });
    const page = await OnboardingStepPage({ params: Promise.resolve({ step: "organization" }), searchParams: Promise.resolve({}) });
    expect(page.props).toMatchObject({ existingTenant: "tenant-private-42", initialOrganization: "Example organization" });
  });
  it.each([
    ["/work/domains/sales/accounts?filter=mine", "/work/domains/sales/accounts?filter=mine"],
    ["https://external.example", "/work"],
  ])("reauthenticates %s with a safe final workspace destination", async (next, expected) => {
    identity.read.mockResolvedValue({ status: 401, user: null });
    await expect(OnboardingStepPage({
      params: Promise.resolve({ step: "welcome" }), searchParams: Promise.resolve({ next }),
    })).rejects.toThrow(`REDIRECT:/login?next=${encodeURIComponent(expected)}`);
  });
});
