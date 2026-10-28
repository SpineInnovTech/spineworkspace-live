// @vitest-environment jsdom

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { TeleportSwitcher, TELEPORT_DOMAINS } from "./teleport-switcher";
import ProfilePage from "@/app/workspace/profile/page";
import { SettingsSurface } from "@/components/settings/settings-surface";
import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { CANONICAL_DOMAIN_SHELL_IDS } from "@spineworkspace/workbench-config";

// Mock next/navigation
const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useSearchParams: () => mockSearchParams,
}));

// Mock auth and department state for SettingsSurface
const mockAuthState = vi.hoisted(() => ({
  user: {
    name: "Alex Morgan",
    email: "alex@example.test",
    tenantId: "org-example",
    tenantName: "Example Organization",
    membershipRole: "member",
    workProfile: { role: "sales", projectionId: "sales" },
    accessibleDomains: [] as string[],
  },
  status: "authenticated",
}));

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => mockAuthState,
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { name: "Sales" },
    profile: { status: "configured", projectionId: "sales" },
    workViews: [{ id: "leads", label: "Inbound Leads", path: "leads", href: "/workspace/work/sales/leads" }],
  }),
}));

beforeEach(() => {
  mockPush.mockClear();
  mockAuthState.user.accessibleDomains = TELEPORT_DOMAINS.map((domain) => domain.id);
  mockSearchParams = new URLSearchParams();
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }))
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Milestone M1 Challenger Stress Suite", () => {
  describe("1. TeleportSwitcher Domain Parity & Structure", () => {
    it("contains exactly 18 domains (13 canonical domains + 5 legacy aliases)", () => {
      expect(TELEPORT_DOMAINS).toHaveLength(18);

      const domainIds = TELEPORT_DOMAINS.map((d) => d.id);

      // Verify all 13 canonical domains exist
      for (const canonicalId of CANONICAL_DOMAIN_SHELL_IDS) {
        expect(domainIds, `Missing canonical domain: ${canonicalId}`).toContain(canonicalId);
      }

      // Verify 5 legacy aliases exist
      const legacyAliases = ["businessops", "personal", "ops", "brandstore", "orgmemory"];
      for (const alias of legacyAliases) {
        expect(domainIds, `Missing legacy alias: ${alias}`).toContain(alias);
      }
    });

    it("verifies all 18 domains have complete metadata and non-empty view arrays", () => {
      for (const domain of TELEPORT_DOMAINS) {
        expect(domain.id).toBeTruthy();
        expect(domain.name).toBeTruthy();
        expect(domain.subdomain).toBeTruthy();
        expect(domain.host).toBe(`${domain.subdomain}.spineworkspace.com`);
        expect(domain.icon).toBeDefined();
        expect(domain.category).toBeDefined();
        expect(domain.color).toBeTruthy();
        expect(domain.description).toBeTruthy();
        expect(domain.primaryTwin).toBeTruthy();
        expect(domain.views.length).toBeGreaterThanOrEqual(3);

        for (const view of domain.views) {
          expect(view.id).toBeTruthy();
          expect(view.label).toBeTruthy();
          expect(view.path).toBeTruthy();
        }
      }
    });

    it("reports catalog results without claiming domains are activated", () => {
      render(<TeleportSwitcher isOpen={true} onClose={vi.fn()} />);
      expect(screen.getByRole("status").textContent).toBe(`${TELEPORT_DOMAINS.length} results`);
      expect(screen.queryByText(/Domains Activated/i)).toBeNull();
    });
  });

  describe("2. TeleportSwitcher Navigation Handler Path Probing", () => {
    // Route validation and canonical home paths are exercised against the real
    // helper in teleport-navigation.test.ts, rather than copied implementations.
    it("executes handleTeleport in component under localhost environment", () => {
      // Mock window.location.hostname
      delete (window as any).location;
      window.location = {
        hostname: "localhost",
        protocol: "http:",
        href: "",
      } as any;

      const onClose = vi.fn();
      render(<TeleportSwitcher isOpen={true} onClose={onClose} />);

      // Click on a domain card
      const salesCard = screen.getByText("Sales Pipeline");
      fireEvent.click(salesCard);

      expect(onClose).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/workspace/work/sales/dashboard");
    });

    it("executes handleTeleport on a specific subview button", () => {
      delete (window as any).location;
      window.location = {
        hostname: "localhost",
        protocol: "http:",
        href: "",
      } as any;

      const onClose = vi.fn();
      render(<TeleportSwitcher isOpen={true} onClose={onClose} />);

      // Click on "→ Inbound Leads" shortcut in Sales
      const leadsBtn = screen.getByText("→ Inbound Leads");
      fireEvent.click(leadsBtn);

      expect(onClose).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/workspace/work/sales/leads");
    });
  });

  describe("2. Profile Page & SettingsSurface Initial Tab Routing", () => {
    it("ProfilePage component mounts SettingsSurface with initialTab='my-profile'", () => {
      render(<ProfilePage />);

      // Verify "My Profile" tab is active by default, NOT "Preferences"
      expect(screen.getByRole("heading", { name: "My Profile" })).toBeTruthy();
      expect(screen.getByText("Active Work Projection Role")).toBeTruthy();
      expect(screen.getByText("Email")).toBeTruthy();

      // Preferences heading should NOT be displayed as active section
      expect(screen.queryByRole("heading", { name: "Preferences" })).toBeNull();
    });

    it("Direct SettingsSurface without initialTab defaults to Preferences", () => {
      render(<SettingsSurface />);

      // Verify "Preferences" tab is active when no initialTab is provided
      expect(screen.getByRole("heading", { name: "Preferences" })).toBeTruthy();
      expect(screen.getByText("Workspace preferences for this account.")).toBeTruthy();
      expect(screen.getByLabelText("Appearance")).toBeTruthy();

      // "My Profile" heading should NOT be displayed as active section
      expect(screen.queryByRole("heading", { name: "My Profile" })).toBeNull();
    });

    it("SettingsSurface respects query parameter ?tab= when initialTab is omitted", () => {
      mockSearchParams = new URLSearchParams("tab=security");
      render(<SettingsSurface />);

      expect(screen.getByRole("heading", { name: "Security & Sessions" })).toBeTruthy();
    });

    it("initialTab='my-profile' takes precedence over query parameter ?tab= on mount", () => {
      // ProfilePage explicitly passes initialTab="my-profile"
      mockSearchParams = new URLSearchParams("tab=security");
      render(<SettingsSurface initialTab="my-profile" />);

      // Even with ?tab=security, initialTab="my-profile" keeps "My Profile" active on mount
      expect(screen.getByRole("heading", { name: "My Profile" })).toBeTruthy();
      expect(screen.getByText("Active Work Projection Role")).toBeTruthy();
    });

    it("SettingsSurface handles TAB_ALIASES correctly", () => {
      const { unmount } = render(<SettingsSurface initialTab="shortcuts" />);
      expect(screen.getByRole("heading", { name: "Keyboard shortcuts" })).toBeTruthy();
      unmount();

      const { unmount: u2 } = render(<SettingsSurface initialTab="ai-memory" />);
      expect(screen.getByRole("heading", { name: "Personal AI & Memory Preferences" })).toBeTruthy();
      u2();

      const { unmount: u3 } = render(<SettingsSurface initialTab="plan-usage" />);
      expect(screen.getByRole("heading", { name: "Plan & Usage" })).toBeTruthy();
      u3();
    });
  });

  describe("3. Projection Route Loader & isScopePrefix Hijack Prevention", () => {
    function mockGatewayFetcher() {
      return vi.fn(async (url: RequestInfo | URL) => {
        const parsedUrl = new URL(String(url));
        const view = parsedUrl.searchParams.get("view");
        const projection = parsedUrl.searchParams.get("projection");

        return Response.json({
          status: "configured",
          projectionId: projection ?? "resolved-from-gateway",
          selectedView: { path: view ?? "default" },
          dimensions: {},
          capabilities: [],
          actions: [],
        });
      });
    }

    it("prevents scope hijacking when viewPath is 'team/sprints' without projectionId", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "team/sprints",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      // isScopePrefix must prevent firstSegment "team" from being set as projection!
      expect(calledUrl.searchParams.get("projection")).toBeNull();
      // gatewayViewPath must remain "team/sprints"
      expect(calledUrl.searchParams.get("view")).toBe("team/sprints");
    });

    it("prevents scope hijacking when viewPath is 'organization/goals' without projectionId", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "organization/goals",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      // isScopePrefix must prevent firstSegment "organization" from being set as projection!
      expect(calledUrl.searchParams.get("projection")).toBeNull();
      // gatewayViewPath must remain "organization/goals"
      expect(calledUrl.searchParams.get("view")).toBe("organization/goals");
    });

    it("resolves single-segment 'dashboard' cleanly without setting projection", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "dashboard",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      expect(calledUrl.searchParams.get("projection")).toBeNull();
      expect(calledUrl.searchParams.get("view")).toBe("dashboard");
    });

    it("correctly extracts projection when viewPath is 'sales/dashboard'", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "sales/dashboard",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      // "sales" is not a scope prefix, so it is extracted as projection
      expect(calledUrl.searchParams.get("projection")).toBe("sales");
      // view path has projection prefix stripped
      expect(calledUrl.searchParams.get("view")).toBe("dashboard");
    });

    it("preserves explicit projectionId when viewPath is 'team/sprints'", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "team/sprints",
        projectionId: "productengineering",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      // Explicit projectionId is preserved
      expect(calledUrl.searchParams.get("projection")).toBe("productengineering");
      // View path remains "team/sprints"
      expect(calledUrl.searchParams.get("view")).toBe("team/sprints");
    });

    it("strips explicit projectionId from viewPath if viewPath was prefixed with projectionId", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "productengineering/team/sprints",
        projectionId: "productengineering",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      expect(calledUrl.searchParams.get("projection")).toBe("productengineering");
      expect(calledUrl.searchParams.get("view")).toBe("team/sprints");
    });

    it("handles leading and trailing slashes in viewPath for scope-prefixed routes", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "///team/sprints///",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      expect(calledUrl.searchParams.get("projection")).toBeNull();
      expect(calledUrl.searchParams.get("view")).toBe("team/sprints");
    });

    it("differentiates 'team-velocity/overview' from 'team/velocity'", async () => {
      const fetcher = mockGatewayFetcher();

      await loadProjectionRoute({
        viewPath: "team-velocity/overview",
        requestHeaders: new Headers(),
        gatewayOrigin: "https://gateway.spineworkspace.com",
        fetcher,
        canvas: null,
      });

      expect(fetcher).toHaveBeenCalled();
      const calledUrl = new URL(String(fetcher.mock.calls[0][0]));

      // "team-velocity" is not "team", so it is treated as a projection ID
      expect(calledUrl.searchParams.get("projection")).toBe("team-velocity");
      expect(calledUrl.searchParams.get("view")).toBe("overview");
    });
  });
});
