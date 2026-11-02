// @vitest-environment jsdom

import { cleanup, render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BlueprintModeBar } from "@/components/workbench/blueprint/blueprint-mode-bar";
import { ProjectionRouteRuntime } from "./projection-route-runtime";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { WorkRegionSlots } from "./work-region-slots";
import { WORKBENCH_MODES, type WorkbenchMode } from "@spineworkspace/workbench-config";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

// --- Navigation Mocks ---
const mockRouter = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
}));

const mockLocation = vi.hoisted(() => ({
  pathname: "/work",
  searchParams: new URLSearchParams(),
}));
const mockAuth = vi.hoisted(() => ({
  user: null as { accessibleDomains: string[] } | null,
  status: "unavailable",
}));
const mockDepartment = vi.hoisted(() => ({
  department: null,
  profile: null as ResolvedProjectionProfile | null,
  workViews: [] as Array<{ id: string; label: string; path: string; href: string }>,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  usePathname: () => mockLocation.pathname,
  useSearchParams: () => mockLocation.searchParams,
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

vi.mock("@/components/l1/domain-view-runtime-registry", () => ({
  getRuntimeDomainView: () => undefined,
}));

vi.mock("@/components/projections/domain-view-shell", () => ({
  DomainViewShell: () => <div data-testid="domain-view-shell">Views body</div>,
}));

vi.mock("@/components/canvas/interactive-canvas-surface", () => ({
  InteractiveCanvasSurface: () => <div data-testid="canvas-surface" />,
}));

vi.mock("@/components/projections/canvas-surface", () => ({
  CanvasSurface: () => <div data-testid="canvas-surface-doc" />,
}));

vi.mock("@/components/projections/twin-projection-surface", () => ({
  TwinProjectionSurface: () => <div data-testid="twin-projection-surface" />,
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => mockDepartment,
}));
vi.mock("@/components/shell/ia-sidebar", () => ({ IASidebar: () => null }));
vi.mock("@/components/shell/account-menu", () => ({ AccountMenu: () => null }));
vi.mock("@/components/platform/host-connection-indicator", () => ({ HostConnectionIndicator: () => null }));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  AuthenticatedUserProvider: ({ children }: { children: ReactNode }) => children,
  useAuthenticatedUser: () => mockAuth,
}));

// --- Test Fixtures ---
const mockView: ResolvedWorkView = {
  id: "account-360",
  label: "Account 360",
  path: "account-360",
  kind: "detail",
  entity: "account",
  description: "Account 360 view",
};

function createMockProfile(domain = "account-success"): ResolvedProjectionProfile {
  return {
    status: "configured",
    projectionId: domain,
    selectedView: mockView,
    dimensions: {
      tenantId: "t1",
      workspaceId: "w1",
      principalId: "p1",
      hostname: `${domain}.spineworkspace.com`,
      roleIds: [domain],
      departmentIds: [domain],
      industryId: null,
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "pol-1",
    },
    navigation: { common: [], work: [], ecosystem: [], platform: [] },
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 100,
      maxRelationships: 500,
      relationshipDepth: 2,
      maxFields: 50,
      maxContextBytes: 131_072,
    },
    capabilities: [],
    skills: [],
    agents: [],
    workflows: [],
    pipelines: [],
    interactionPolicy: {
      twinState: "silent",
      placement: "contextual",
      globalSticky: false,
      controls: [],
    },
  };
}

function createReadyResult(domain = "account-success", viewLabel = "Account 360"): ProjectionRouteResult {
  const profile = createMockProfile(domain);
  const view: ResolvedWorkView = {
    ...mockView,
    id: viewLabel.toLowerCase().replace(/\s+/g, "-"),
    label: viewLabel,
    path: `${domain}/${viewLabel.toLowerCase().replace(/\s+/g, "-")}`,
  };

  return {
    status: "ready",
    authorityKey: "verified",
    profile,
    view,
    payload: {
      workbench: {
        workspace_id: "w1",
        tenant_id: "t1",
        projection_id: domain,
        profile,
        entities: {
          accounts: [
            {
              id: "acc-1",
              name: "Acme Corp",
              entity_type: "account",
              status: "active",
              metadata: { owner: "Alice", stage: "Enterprise" },
              updated_at: "2026-10-26T12:00:00Z",
            },
          ],
        },
        relationships: [],
        timeline: [],
        signals: [],
        capabilities: [],
        governance: [],
        actions: [],
        twinContext: { recent_proposals: [] },
      },
      metadata: { source_tenants: ["t1"] },
    } as any,
    activeContext: {
      contractVersion: "active-context.v1",
      contextId: "ctx-1",
      tenantId: "t1",
      selection: {
        domain,
        view: view.id,
        entityType: "account",
        entityId: "acc-1",
        workId: null,
      },
      entityContext: null,
      entity360: null,
      canonicalSpine: null,
      workRoot: null,
      businessContext: {
        objectiveId: "obj-1",
        objectiveTitle: "Net Retention",
        goalId: "goal-1",
        goalTitle: "Retention Goal",
        kpis: [],
      },
      goalsContext: {
        operating_profile_ref: "profile-1",
        evaluations: [
          {
            goal_title: "Increase Net Retention",
            explanation: "Scoped goals from governed Spine context",
            missing_requirements: [],
            result: "achieved",
          },
        ],
      },
    } as any,
    activeContextState: "ready",
    navigationSummary: null,
    scopeAvailable: null,
  };
}

describe("Milestone 2 Challenger 2: Empirical Stress Test of Top 8-Mode Bar, Find Jump Bar & View Header", () => {
  beforeEach(() => {
    mockRouter.replace.mockClear();
    mockRouter.push.mockClear();
    mockLocation.pathname = "/work";
    mockLocation.searchParams = new URLSearchParams();
    mockAuth.user = null;
    mockAuth.status = "unavailable";
    mockDepartment.profile = null;
    mockDepartment.workViews = [];
  });

  afterEach(() => {
    cleanup();
  });

  // =========================================================================
  // PROBE 1: Mode switching across all 8 modes
  // =========================================================================
  describe("Probe 1: 8-Mode Bar Mode Switching & Accessibility", () => {
    const canonical8Modes: WorkbenchMode[] = [
      "workbench",
      "table",
      "canvas",
      "documents",
      "graph",
      "analytics",
      "automations",
      "twin",
    ];

    it("verifies WORKBENCH_MODES contains exactly the 8 canonical modes in correct order", () => {
      expect(WORKBENCH_MODES).toHaveLength(8);
      const modeIds = WORKBENCH_MODES.map((m) => m.id);
      expect(modeIds).toEqual(canonical8Modes);
    });

    it("renders all 8 mode tabs in BlueprintModeBar with correct labels and accessibility roles", () => {
      const onModeChange = vi.fn();
      render(<BlueprintModeBar activeMode="workbench" onModeChange={onModeChange} />);

      const tablist = screen.getByRole("tablist", { name: "Workbench modes" });
      expect(tablist).toBeTruthy();

      const tabs = within(tablist).getAllByRole("tab");
      expect(tabs).toHaveLength(8);

      const expectedLabels = [
        "Workbench",
        "Table",
        "Canvas",
        "Documents",
        "Graph",
        "Analytics",
        "Automations",
        "Twin",
      ];

      tabs.forEach((tab, index) => {
        expect(tab.textContent).toContain(expectedLabels[index]);
        expect(tab.getAttribute("data-testid")).toBe(`mode-tab-${canonical8Modes[index]}`);
      });
    });

    it("empirically probes clicking each of the 8 modes in ProjectionRouteRuntime and verifies URL update without page reload", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      mockLocation.pathname = "/work";
      mockLocation.searchParams = new URLSearchParams("scope=team&filter=active");

      render(<ProjectionRouteRuntime result={readyResult} />);

      for (const mode of canonical8Modes) {
        mockRouter.replace.mockClear();
        const tab = screen.getByTestId(`mode-tab-${mode}`);
        expect(tab).toBeTruthy();

        // Click the mode tab
        fireEvent.click(tab);

        // Verify router.replace was called (client-side update, NOT window.location reload)
        expect(mockRouter.replace).toHaveBeenCalledTimes(1);

        const [calledDestination, calledOptions] = mockRouter.replace.mock.calls[0];

        // Must preserve scroll: false to avoid jumping
        expect(calledOptions).toEqual({ scroll: false });

        // Destination must update ?mode=... and preserve other parameters
        const url = new URL(calledDestination, "https://product.invalid");
        expect(url.searchParams.get("mode")).toBe(mode);
        expect(url.searchParams.get("scope")).toBe("team");
        expect(url.searchParams.get("filter")).toBe("active");
        expect(url.searchParams.has("surface")).toBe(false); // surface alias stripped
      }
    });

    it("verifies active mode styling and aria-selected state for each mode", () => {
      for (const mode of canonical8Modes) {
        mockLocation.searchParams = new URLSearchParams(`mode=${mode}`);
        const readyResult = createReadyResult();
        const { unmount } = render(<ProjectionRouteRuntime result={readyResult} />);

        const activeTab = screen.getByTestId(`mode-tab-${mode}`);
        expect(activeTab.getAttribute("aria-selected")).toBe("true");
        expect(activeTab.getAttribute("tabIndex")).toBe("0");
        expect(activeTab.className).toContain("bg-[var(--iw-primary-soft)]");
        expect(activeTab.className).toContain("text-[#005A9E]");

        // All other 7 tabs must be aria-selected="false" and tabIndex="-1"
        for (const otherMode of canonical8Modes) {
          if (otherMode !== mode) {
            const inactiveTab = screen.getByTestId(`mode-tab-${otherMode}`);
            expect(inactiveTab.getAttribute("aria-selected")).toBe("false");
            expect(inactiveTab.getAttribute("tabIndex")).toBe("-1");
          }
        }

        unmount();
      }
    });

    it("verifies keyboard navigation: ArrowRight, ArrowLeft wrap-around, Home, and End keys", () => {
      const onModeChange = vi.fn();
      render(<BlueprintModeBar activeMode="workbench" onModeChange={onModeChange} />);

      const workbenchTab = screen.getByTestId("mode-tab-workbench");

      // ArrowRight from workbench (index 0) -> table (index 1)
      fireEvent.keyDown(workbenchTab, { key: "ArrowRight" });
      expect(onModeChange).toHaveBeenLastCalledWith("table");

      // ArrowLeft from workbench (index 0) -> wraps around to twin (index 7)
      fireEvent.keyDown(workbenchTab, { key: "ArrowLeft" });
      expect(onModeChange).toHaveBeenLastCalledWith("twin");

      // End key -> twin (index 7)
      fireEvent.keyDown(workbenchTab, { key: "End" });
      expect(onModeChange).toHaveBeenLastCalledWith("twin");

      // Home key -> workbench (index 0)
      const twinTab = screen.getByTestId("mode-tab-twin");
      fireEvent.keyDown(twinTab, { key: "Home" });
      expect(onModeChange).toHaveBeenLastCalledWith("workbench");
    });

    it("verifies that the 'Library' button does NOT appear anywhere in the mode bar DOM", () => {
      const onModeChange = vi.fn();
      render(<BlueprintModeBar activeMode="workbench" onModeChange={onModeChange} onOpenLibrary={vi.fn()} />);

      expect(screen.queryByRole("button", { name: /library/i })).toBeNull();
      expect(screen.queryByText(/library/i)).toBeNull();
      expect(screen.queryByTestId("mode-tab-library")).toBeNull();

      const tabs = screen.getAllByRole("tab");
      expect(tabs).toHaveLength(8);
      for (const tab of tabs) {
        expect(tab.textContent?.toLowerCase()).not.toContain("library");
      }
    });
  });

  // =========================================================================
  // PROBE 2: Duplicate Mode Bars & WorkRegionSlots Suppression
  // =========================================================================
  describe("Probe 2: Duplicate Mode Bar Suppression (WorkRegionSlots)", () => {
    it("verifies NO duplicate mode bars are rendered in ProjectionRouteRuntime with full WorkRegionSlots", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      render(<ProjectionRouteRuntime result={readyResult} />);

      // Exactly ONE blueprint-mode-bar should exist on the screen
      const modeBars = screen.getAllByTestId("blueprint-mode-bar");
      expect(modeBars).toHaveLength(1);

      // Exactly ONE Workbench modes tablist should exist on the screen
      const tablists = screen.getAllByRole("tablist", { name: "Workbench modes" });
      expect(tablists).toHaveLength(1);
    });

    it("verifies WorkRegionSlots suppresses internal BlueprintModeBar when showModeBar={false}", () => {
      const profile = createMockProfile("sales");
      const readyResult = createReadyResult("sales", "Deal Pipeline");

      render(
        <WorkRegionSlots
          profile={profile}
          view={mockView}
          authorizedPayload={readyResult.payload}
          activeContext={readyResult.activeContext}
          activeContextState="ready"
          authorityKey="verified"
          showModeBar={false}
        />
      );

      // When showModeBar={false}, zero BlueprintModeBar should be rendered inside WorkRegionSlots
      expect(screen.queryByTestId("blueprint-mode-bar")).toBeNull();
      expect(screen.queryByRole("tablist", { name: "Workbench modes" })).toBeNull();
    });

    it("verifies WorkRegionSlots renders BlueprintModeBar when showModeBar={true} (backward compatibility)", () => {
      const profile = createMockProfile("sales");
      const readyResult = createReadyResult("sales", "Deal Pipeline");

      render(
        <WorkRegionSlots
          profile={profile}
          view={mockView}
          authorizedPayload={readyResult.payload}
          activeContext={readyResult.activeContext}
          activeContextState="ready"
          authorityKey="verified"
          showModeBar={true}
        />
      );

      // When showModeBar={true}, exactly one BlueprintModeBar is rendered
      expect(screen.getByTestId("blueprint-mode-bar")).toBeTruthy();
      expect(screen.getByRole("tablist", { name: "Workbench modes" })).toBeTruthy();
    });
  });

  // =========================================================================
  // PROBE 3: Find Jump Bar (Find a work view… ⌘K)
  // =========================================================================
  describe("Probe 3: Find Jump Bar Placement & TeleportSwitcher Integration", () => {
    it("verifies Jump Bar button renders with exact text and keyboard shortcut badge", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      render(<ProjectionRouteRuntime result={readyResult} />);

      const jumpBtn = screen.getByRole("button", { name: "Find a work view" });
      expect(jumpBtn).toBeTruthy();
      expect(jumpBtn.textContent).toContain("Find a work view…");
      expect(jumpBtn.textContent).toContain("⌘K");
      expect(jumpBtn.getAttribute("title")).toBe("Find a work view (⌘K)");
    });

    it("verifies Jump Bar is positioned directly beneath the BlueprintModeBar in DOM order", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      render(<ProjectionRouteRuntime result={readyResult} />);

      const modeBar = screen.getByTestId("blueprint-mode-bar");
      const jumpBtn = screen.getByRole("button", { name: "Find a work view" });

      // Compare document position: jumpBtn must follow modeBar
      const position = modeBar.compareDocumentPosition(jumpBtn);
      expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("opens the same shell-owned dialog from both search controls and restores focus", async () => {
      const user = userEvent.setup();
      const readyResult = createReadyResult("sales", "Deal Pipeline");
      render(<IAAppShell><ProjectionRouteRuntime result={readyResult} /></IAAppShell>);

      // Initially, TeleportSwitcher modal is NOT open
      expect(screen.queryByRole("textbox", { name: "Search work views" })).toBeNull();

      const triggers = screen.getAllByRole("button", { name: "Find a work view" });
      expect(triggers).toHaveLength(2);
      for (const trigger of triggers) {
        await user.click(trigger);
        expect(screen.getAllByRole("dialog", { name: "Find a work view" })).toHaveLength(1);
        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Search work views" }));
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).toBeNull();
        await waitFor(() => expect(document.activeElement).toBe(trigger));
      }
    });

    it("verifies closing TeleportSwitcher via Escape key", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      render(<IAAppShell><ProjectionRouteRuntime result={readyResult} /></IAAppShell>);

      const jumpBtn = within(screen.getByRole("main")).getByRole("button", { name: "Find a work view" });
      fireEvent.click(jumpBtn);

      expect(screen.getByRole("textbox", { name: "Search work views" })).toBeTruthy();

      // Press Escape
      fireEvent.keyDown(document, { key: "Escape" });

      // Modal should be closed
      expect(screen.queryByRole("textbox", { name: "Search work views" })).toBeNull();
    });

    it("verifies ⌘K / Ctrl+K keyboard shortcut toggles TeleportSwitcher", () => {
      const readyResult = createReadyResult("account-success", "Account 360");
      render(<IAAppShell><ProjectionRouteRuntime result={readyResult} /></IAAppShell>);

      expect(screen.queryByRole("textbox", { name: "Search work views" })).toBeNull();

      // Press Cmd+K to open
      fireEvent.keyDown(window, { key: "k", metaKey: true });
      expect(screen.getByRole("textbox", { name: "Search work views" })).toBeTruthy();
      expect(screen.getAllByRole("dialog", { name: "Find a work view" })).toHaveLength(1);

      // Press Cmd+K to close
      fireEvent.keyDown(window, { key: "k", metaKey: true });
      expect(screen.queryByRole("textbox", { name: "Search work views" })).toBeNull();

      // Press Ctrl+K to open
      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
      expect(screen.getByRole("textbox", { name: "Search work views" })).toBeTruthy();
      expect(screen.getAllByRole("dialog", { name: "Find a work view" })).toHaveLength(1);
      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByRole("textbox", { name: "Search work views" })).toBeNull();
    });

    it("keeps keyboard focus inside search and navigates the chosen view once", async () => {
      const user = userEvent.setup();
      mockAuth.status = "authenticated";
      mockAuth.user = { accessibleDomains: ["sales"] };
      mockDepartment.profile = createMockProfile("sales");
      mockDepartment.workViews = [
        { id: "leads", label: "Leads", path: "leads", href: "/workspace/work/sales/leads" },
        { id: "forecast", label: "Forecast", path: "forecast", href: "/workspace/work/sales/forecast" },
      ];
      render(<IAAppShell><ProjectionRouteRuntime result={createReadyResult("sales", "Deal Pipeline")} /></IAAppShell>);
      await user.click(within(screen.getByRole("main")).getByRole("button", { name: "Find a work view" }));
      const searchInput = screen.getByRole("textbox", { name: "Search work views" });
      await user.type(searchInput, "sales");
      expect(screen.queryByRole("button", { name: "Open Product Engineering" })).toBeNull();
      const dialog = screen.getByRole("dialog", { name: "Find a work view" });
      const lastView = within(dialog).getAllByRole("button").at(-1)!;
      lastView.focus();
      await user.tab();
      expect(document.activeElement).toBe(searchInput);
      await user.tab({ shift: true });
      expect(document.activeElement).toBe(lastView);
      await user.click(screen.getByRole("button", { name: "→ Leads" }));
      expect(mockRouter.push).toHaveBeenCalledTimes(1);
      expect(mockRouter.push).toHaveBeenCalledWith("/workspace/work/sales/leads");
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  // =========================================================================
  // PROBE 4: View Header Across 13 Canonical Domains
  // =========================================================================
  describe("Probe 4: View Header Kicker & Scoped Context Badge Across Domains", () => {
    const domainTestCases = [
      { domain: "account-success", expectedKicker: "ACCOUNT SUCCESS · ROLE-AWARE VIEW", viewLabel: "Account 360" },
      { domain: "technical-account-success", expectedKicker: "TECHNICAL ACCOUNT SUCCESS · ROLE-AWARE VIEW", viewLabel: "API Portfolio" },
      { domain: "sales", expectedKicker: "SALES · ROLE-AWARE VIEW", viewLabel: "Deal Pipeline" },
      { domain: "revops", expectedKicker: "REVOPS · ROLE-AWARE VIEW", viewLabel: "Funnel Leakage" },
      { domain: "marketing", expectedKicker: "MARKETING · ROLE-AWARE VIEW", viewLabel: "Campaign Performance" },
      { domain: "content", expectedKicker: "CONTENT · ROLE-AWARE VIEW", viewLabel: "Editorial Pipeline" },
      { domain: "service", expectedKicker: "SERVICE · ROLE-AWARE VIEW", viewLabel: "Service Delivery" },
      { domain: "support", expectedKicker: "SUPPORT · ROLE-AWARE VIEW", viewLabel: "Ticket Escalations" },
      { domain: "productengineering", expectedKicker: "PRODUCTENGINEERING · ROLE-AWARE VIEW", viewLabel: "Sprint Velocity" },
      { domain: "finance", expectedKicker: "FINANCE · ROLE-AWARE VIEW", viewLabel: "Revenue Recognition" },
      { domain: "humanresources", expectedKicker: "HUMANRESOURCES · ROLE-AWARE VIEW", viewLabel: "Attrition Risk" },
      { domain: "legal", expectedKicker: "LEGAL · ROLE-AWARE VIEW", viewLabel: "Contract Obligations" },
      { domain: "founderops", expectedKicker: "FOUNDEROPS · ROLE-AWARE VIEW", viewLabel: "Cash Runway" },
    ];

    for (const { domain, expectedKicker, viewLabel } of domainTestCases) {
      it(`renders kicker '${expectedKicker}' and view title '${viewLabel}' for domain '${domain}'`, () => {
        const readyResult = createReadyResult(domain, viewLabel);
        const { unmount } = render(<ProjectionRouteRuntime result={readyResult} />);

        // Verify kicker
        const kicker = screen.getByText(expectedKicker);
        expect(kicker).toBeTruthy();
        expect(kicker.className).toContain("text-[11px]");
        expect(kicker.className).toContain("font-semibold");
        expect(kicker.className).toContain("uppercase");

        // Verify view title in h1
        const heading = screen.getByRole("heading", { level: 1, name: viewLabel });
        expect(heading).toBeTruthy();
        expect(heading.className).toContain("text-2xl");
        expect(heading.className).toContain("font-bold");
        expect(heading.className).toContain("text-[var(--iw-text-primary)]");

        // Verify Same scoped context badge
        const badge = screen.getByText("Same scoped context");
        expect(badge).toBeTruthy();
        expect(badge.className).toContain("rounded-full");
        expect(badge.className).toContain("border-[var(--iw-border-accent)]");
        expect(badge.className).toContain("bg-[var(--iw-primary-soft)]");
        expect(badge.className).toContain("text-[#005A9E]");

        unmount();
      });
    }

    it("verifies fallback kicker when projectionId and view path are empty", () => {
      const readyResult = createReadyResult();
      readyResult.profile.projectionId = "" as any;
      readyResult.view = { id: "custom", label: "Custom View", path: "" } as any;

      render(<ProjectionRouteRuntime result={readyResult} />);

      // Defaults to account-success -> ACCOUNT SUCCESS · ROLE-AWARE VIEW
      expect(screen.getByText("ACCOUNT SUCCESS · ROLE-AWARE VIEW")).toBeTruthy();
      expect(screen.getByRole("heading", { level: 1, name: "Custom View" })).toBeTruthy();
      expect(screen.getByText("Same scoped context")).toBeTruthy();
    });
  });
});
