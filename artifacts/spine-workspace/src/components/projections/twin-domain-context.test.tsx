// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TwinProjectionSurface } from "./twin-projection-surface";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({ user: { workProfile: { role: "cs-manager" }, roles: ["member"] } }),
}));
vi.mock("@/components/workbench/twin/platform-tabs/twin-agent-fleet-tab", () => ({
  TwinAgentFleetTab: ({ userRole, domain }: { userRole: string; domain: string }) => <p data-testid="child">{userRole}:{domain}</p>,
}));
vi.mock("@/components/workbench/surfaces/twin-work-surface", () => ({
  TwinWorkSurface: ({ userRole, domainId }: { userRole: string; domainId: string }) => <p data-testid="child">{userRole}:{domainId}</p>,
}));
vi.mock("@/components/workbench/twin/twin-chat-view", () => ({
  TwinChatView: ({ role, domain }: { role: string; domain: string }) => <p data-testid="child">{role}:{domain}</p>,
}));
vi.mock("@/components/workbench/twin/platform-tabs/twin-approval-queue-tab", () => ({ TwinApprovalQueueTab: () => null }));
afterEach(cleanup);

describe("verified Twin domain context", () => {
  it.each(["agents", "active-work", "openwebui-chat"])("keeps %s on the authorized TAM workbench despite a saved CS profile", (tab) => {
    const result = {
      status: "ready", payload: { workbench: { department: "technical-account-success", entities: {}, twinContext: {} } },
    } as Extract<ProjectionRouteResult, { status: "ready" }>;
    render(<TwinProjectionSurface result={result} tab={tab} />);
    expect(screen.getByTestId("child").textContent).toBe("tam:technical-account-success");
    const facetLinks = within(screen.getByRole("navigation", { name: "My Twin Facet Navigation" })).getAllByRole("link");
    expect(facetLinks).toHaveLength(17);
    for (const link of facetLinks) {
      const href = link.getAttribute("href")!;
      const destination = new URL(href, "https://app.test");
      expect(destination.pathname).toBe("/workspace/twin");
      expect(destination.searchParams.get("tab")).toBeTruthy();
      expect(destination.searchParams.get("projection")).toBe("technical-account-success");
    }
  });
});
