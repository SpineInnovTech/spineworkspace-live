/** @vitest-environment jsdom */
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { OnboardingContainer } from "./onboarding-container";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));
vi.mock("@/lib/data", () => ({ getDataProvider: vi.fn() }));
vi.mock("./layout", () => ({ OnboardingLayout: ({ children, onBack }: any) => <div><button onClick={onBack}>Previous step</button>{children}</div> }));
vi.mock("./steps", () => ({ IdentityStep: () => null, OrganizationStep: () => null, RoleStep: () => null, DepartmentStep: () => null, IndustryStep: () => null, ConfirmStep: () => null }));
vi.mock("./discover-step", () => ({ DiscoverStep: ({ connectedIds }: { connectedIds: string[] }) => <p>Previous sources: {connectedIds.join(",")}</p> }));
vi.mock("./configure-step", () => ({ ConfigureStep: () => null }));
vi.mock("./activate-step", () => ({ ActivateStep: () => null }));
vi.mock("./hydration-step", () => ({ HydrationStep: () => null }));
vi.mock("@/components/platform/connect-host-drawer", () => ({ ConnectHostDrawer: () => null, HostLogo: () => null }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it("revisiting host linking preserves saved connection choices and discovery context", async () => {
  const writes: any[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (url === "/api/onboarding/state" && init?.method === "POST") {
      writes.push(JSON.parse(String(init.body)));
      return Response.json({ success: true });
    }
    if (url === "/api/onboarding/state") return Response.json({ state: {
      tenantId: "fixture-tenant",
      steps: Object.fromEntries(["identity", "organization", "work-profile", "discover", "connect"].map(id => [id, { completed: true }])),
      profile: { connectedConnectors: "existing-slack", selectedConnectors: "existing-slack,selected-crm" },
    } });
    return Response.json({ hosts: [], resources: [], externalAccounts: [] });
  }));
  render(<OnboardingContainer userId="fixture-user" tenantId="fixture-tenant" routeStep="connect" />);
  fireEvent.click(await screen.findByRole("button", { name: "Continue without a host" }));
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(writes[0].steps.connect).toEqual({ completed: true, skipped: false });
  expect(writes[0]).not.toHaveProperty("profile");
  fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
  fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
  expect(await screen.findByText("Previous sources: existing-slack")).toBeTruthy();
});
