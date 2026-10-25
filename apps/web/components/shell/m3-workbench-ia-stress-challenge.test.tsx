// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

/* --------------------------------------------------------------------------
 * Navigation & Server Mocks
 * -------------------------------------------------------------------------- */

const navState = vi.hoisted(() => ({
  pathname: "/workspace/work/pipeline",
  view: ["pipeline"],
  searchParams: new URLSearchParams(),
  redirectSpy: vi.fn((href: string) => {
    throw Object.assign(new Error(`NEXT_REDIRECT:${href}`), { href, digest: `NEXT_REDIRECT;${href}` });
  }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
  useParams: () => ({ view: navState.view }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => navState.searchParams,
  redirect: (href: string) => navState.redirectSpy(href),
}));

const authState = vi.hoisted(() => ({
  user: {
    userId: "usr-1",
    name: "Alex Morgan",
    email: "alex@example.test",
    tenantId: "org-1",
    tenantName: "Acme Corp",
    membershipRole: "owner",
    accessibleDomains: [] as string[],
    workProfile: { role: "sales-rep", projectionId: "sales" },
    needsWorkspace: false,
    needsTenantSelection: false,
  },
  status: "authenticated",
  clearIdentity: vi.fn(),
  refreshIdentity: vi.fn(),
}));

vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/hooks/use-authenticated-user")>();
  return {
    ...actual,
    useAuthenticatedUser: () => authState,
    AuthenticatedUserProvider: ({ children }: { children: ReactNode }) => children,
  };
});

const identityMock = vi.hoisted(() => ({
  readWorkspaceIdentity: vi.fn(),
}));

vi.mock("@/lib/server/workspace-identity", () => ({
  readWorkspaceIdentity: (headers: unknown) => identityMock.readWorkspaceIdentity(headers),
}));

const headersMock = vi.hoisted(() => ({
  currentHeaders: new Headers({ "x-user-id": "usr-1" }),
}));

vi.mock("next/headers", () => ({
  headers: async () => headersMock.currentHeaders,
}));

/* --------------------------------------------------------------------------
 * Component Imports
 * -------------------------------------------------------------------------- */

import {
  DepartmentProvider,
  useDepartment,
  resolveCanonicalDepartment,
  extractDomainFromWorkPath,
} from "@/components/providers/department-provider";
import { IASidebar } from "@/components/shell/ia-sidebar";
import {
  renderWorkViewPage,
  PersonalExecutionListView,
} from "@/lib/workbench/work-view-page";
import PlatformLayout from "@/app/platform/layout";
import AdminLayout from "@/app/admin/layout";
import { SettingsSurface } from "@/components/settings/settings-surface";
import nextConfig from "../../next.config.mjs";
import { WORKSPACE_PATH_HEADER } from "@/lib/entry-context";
import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

/* --------------------------------------------------------------------------
 * Test Fixtures & Helpers
 * -------------------------------------------------------------------------- */

const sampleProfile: ResolvedProjectionProfile = {
  status: "configured",
  projectionId: "sales",
  dimensions: {
    tenantId: "org-1",
    workspaceId: "ws-1",
    principalId: "p-1",
    hostname: "sales.spineworkspace.com",
    roleIds: ["sales"],
    departmentIds: ["sales"],
    industryId: null,
    activeEntityId: null,
    activeWorkId: null,
    policySnapshotId: "pol-1",
  },
  navigation: {
    common: [{ id: "home", label: "Home", href: "/workspace/home", group: "home" }],
    work: [
      { id: "pipeline", label: "Pipeline", path: "pipeline", kind: "board", entity: "deal", description: "Deals" },
      { id: "dashboard", label: "Dashboard", path: "dashboard", kind: "dashboard", entity: "deal", description: "Dashboard" },
    ],
    ecosystem: [],
    platform: [],
  },
  selectedView: { id: "pipeline", label: "Pipeline", path: "pipeline", kind: "board", entity: "deal", description: "Deals" },
  fieldVisibility: [],
  contextLimits: { maxEntities: 10, maxRelationships: 10, relationshipDepth: 1, maxFields: 10, maxContextBytes: 4096 },
  capabilities: [],
  skills: [],
  agents: [],
  workflows: [],
  pipelines: [],
  interactionPolicy: { placement: "contextual", globalSticky: false, twinState: "silent", controls: [] },
};

function Probe() {
  const context = useDepartment();
  return (
    <div>
      <span data-testid="is-resolved">{String(context.isDepartmentResolved)}</span>
      <span data-testid="active-dept">{context.activeDepartment ?? "null"}</span>
      <span data-testid="slug">{context.slug ?? "null"}</span>
      <span data-testid="state">{context.profileState ?? "null"}</span>
      <span data-testid="views-count">{context.workViews.length}</span>
    </div>
  );
}

beforeEach(() => {
  navState.pathname = "/workspace/work/pipeline";
  navState.view = ["pipeline"];
  navState.searchParams = new URLSearchParams();
  navState.redirectSpy.mockClear();
  identityMock.readWorkspaceIdentity.mockReset();
  headersMock.currentHeaders = new Headers({ "x-user-id": "usr-1" });
  authState.status = "authenticated";
  authState.user.membershipRole = "owner";
  authState.user.accessibleDomains = [];
  authState.user.tenantId = "org-1";
  authState.user.needsWorkspace = false;
  authState.user.needsTenantSelection = false;
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/* ==========================================================================
 * SUITE 1: URL Sync with Complex / Unusual Domain Inputs (R5.1)
 * ========================================================================== */

describe("Empirical Challenger: 1. URL Domain Synchronization & Complex Inputs (R5.1)", () => {
  it("resolves all supported aliases and canonical projection IDs correctly", () => {
    const aliasMatrix = [
      // CS & TAM
      { input: "cs", expected: "account-success" },
      { input: "customer-success", expected: "account-success" },
      { input: "customer_success", expected: "account-success" },
      { input: "tas", expected: "technical-account-success" },
      { input: "tam", expected: "technical-account-success" },
      { input: "technical-success", expected: "technical-account-success" },
      { input: "technical_success", expected: "technical-account-success" },
      { input: "technical-account-success", expected: "technical-account-success" },
      { input: "technical_account_success", expected: "technical-account-success" },
      // RevOps & Revenue
      { input: "revenue", expected: "revops" },
      { input: "revops", expected: "revops" },
      // Engineering
      { input: "engineering", expected: "productengineering" },
      { input: "product-engineering", expected: "productengineering" },
      { input: "product_engineering", expected: "productengineering" },
      { input: "eng", expected: "productengineering" },
      { input: "productengineering", expected: "productengineering" },
      // Operations
      { input: "businessops", expected: "operations" },
      { input: "bizops", expected: "operations" },
      { input: "operations", expected: "operations" },
      { input: "ops", expected: "ops" },
      // Founder
      { input: "founder", expected: "founderops" },
      { input: "founder-ops", expected: "founderops" },
      { input: "founder_ops", expected: "founderops" },
      { input: "founderops", expected: "founderops" },
      // HR
      { input: "hr", expected: "humanresources" },
      { input: "humanresources", expected: "humanresources" },
      // Legal
      { input: "contracts", expected: "legal" },
      { input: "compliance", expected: "legal" },
      { input: "counsel", expected: "legal" },
      { input: "legal", expected: "legal" },
      // Standard Direct Domains
      { input: "sales", expected: "sales" },
      { input: "marketing", expected: "marketing" },
      { input: "content", expected: "content" },
      { input: "finance", expected: "finance" },
      { input: "support", expected: "support" },
      { input: "service", expected: "service" },
    ];

    for (const { input, expected } of aliasMatrix) {
      expect(resolveCanonicalDepartment(input)).toBe(expected);
    }
  });

  it("[Finding F1 — Vulnerability] reveals missing hyphenated keys in CANONICAL_DEPARTMENT_ALIASES for rev-ops and biz-ops", () => {
    // Because CANONICAL_DEPARTMENT_ALIASES has revops and bizops without hyphens,
    // input with underscore 'rev_ops' normalizes to 'rev-ops' and returns null.
    expect(resolveCanonicalDepartment("rev_ops")).toBeNull();
    expect(resolveCanonicalDepartment("biz_ops")).toBeNull();
    expect(resolveCanonicalDepartment("business_ops")).toBeNull();
    // But direct forms succeed
    expect(resolveCanonicalDepartment("revops")).toBe("revops");
    expect(resolveCanonicalDepartment("bizops")).toBe("operations");
    expect(resolveCanonicalDepartment("businessops")).toBe("operations");
  });

  it("handles mixed-case, whitespace, and delimiter variations resiliently", () => {
    expect(resolveCanonicalDepartment("  CUSTOMER_SUCCESS  ")).toBe("account-success");
    expect(resolveCanonicalDepartment("TaM")).toBe("technical-account-success");
    expect(resolveCanonicalDepartment("BiZoPs")).toBe("operations");
    expect(resolveCanonicalDepartment("FOUNDER_OPS")).toBe("founderops");
    expect(resolveCanonicalDepartment(" PRODUCT_ENGINEERING ")).toBe("productengineering");
    expect(resolveCanonicalDepartment("hR")).toBe("humanresources");
    expect(resolveCanonicalDepartment("CONTRACTS")).toBe("legal");
  });

  it("rejects malicious, empty, or unknown domain inputs gracefully without crashing", () => {
    expect(resolveCanonicalDepartment("")).toBeNull();
    expect(resolveCanonicalDepartment("   ")).toBeNull();
    expect(resolveCanonicalDepartment(null)).toBeNull();
    expect(resolveCanonicalDepartment(undefined)).toBeNull();
    expect(resolveCanonicalDepartment("..")).toBeNull();
    expect(resolveCanonicalDepartment("../admin")).toBeNull();
    expect(resolveCanonicalDepartment("<script>alert(1)</script>")).toBeNull();
    expect(resolveCanonicalDepartment("non_existent_fake_domain_404")).toBeNull();
  });

  it("extracts and canonicalizes domains from deep and complex work pathnames", () => {
    expect(extractDomainFromWorkPath("/workspace/work/customer_success/dashboard")).toBe("account-success");
    expect(extractDomainFromWorkPath("/workspace/work/tam/deep/view")).toBe("technical-account-success");
    expect(extractDomainFromWorkPath("/workspace/work/bizops/view")).toBe("operations");
    expect(extractDomainFromWorkPath("/workspace/work/founder_ops/strategic-hub/goals/2026")).toBe("founderops");
    expect(extractDomainFromWorkPath("/workspace/work/product_engineering/sprints/active")).toBe("productengineering");
    expect(extractDomainFromWorkPath("/workspace/work/sales/pipeline/deals/456")).toBe("sales");

    // Non-matching or invalid paths
    expect(extractDomainFromWorkPath("/workspace/work")).toBeNull();
    expect(extractDomainFromWorkPath("/workspace/work/")).toBeNull();
    expect(extractDomainFromWorkPath("/workspace/inbox")).toBeNull();
    expect(extractDomainFromWorkPath("/platform/mcp")).toBeNull();
    expect(extractDomainFromWorkPath("/workspace/work/unknown-fake-domain/view")).toBeNull();
  });

  it("synchronizes activeDepartment in DepartmentProvider immediately with deep URL pathnames", async () => {
    navState.pathname = "/workspace/work/customer_success/dashboard";
    const getProfile = vi.fn(async (view: string, domain?: string) => ({
      ...sampleProfile,
      projectionId: (domain ?? "account-success") as any,
    }));

    render(
      <DepartmentProvider departmentSlug="founderops" profileClient={{ getProfile }}>
        <Probe />
      </DepartmentProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("is-resolved").textContent).toBe("true");
      expect(screen.getByTestId("active-dept").textContent).toBe("account-success");
      expect(screen.getByTestId("slug").textContent).toBe("account-success");
    });
    expect(getProfile).toHaveBeenCalledWith("dashboard", "account-success");
  });

  it("handles multi-segment subpaths by initially fetching the domain home profile and extracting canonical domain", async () => {
    navState.pathname = "/workspace/work/tam/deep/view";
    const getProfile = vi.fn(async (_view: string, domain?: string) => ({
      ...sampleProfile,
      projectionId: (domain ?? "technical-account-success") as any,
    }));

    render(
      <DepartmentProvider departmentSlug="sales" profileClient={{ getProfile }}>
        <Probe />
      </DepartmentProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("active-dept").textContent).toBe("technical-account-success");
    });
    // In DepartmentProvider line 247, multi-segment views (containing '/') fetch the base domain view initialView=""
    expect(getProfile).toHaveBeenCalledWith("", "technical-account-success");
  });
});

/* ==========================================================================
 * SUITE 2: IA Sidebar Collapse Toggling & Blueprint Default (R5.2)
 * ========================================================================== */

describe("Empirical Challenger: 2. IA Sidebar Collapsible Tree & Canonical Workbook Order (R5.2)", () => {
  it("defaults to variant='blueprint' with data-testid='ia-sidebar-blueprint'", () => {
    render(<IASidebar />);
    expect(screen.getByTestId("ia-sidebar-blueprint")).toBeTruthy();
    expect(screen.queryByTestId("ia-sidebar")).toBeNull();
  });

  it("renders collapsible authorized domain views tree inside My Work card and toggles expansion", () => {
    authState.user.accessibleDomains = ["sales", "founderops", "operations"];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    expect(tree).toBeTruthy();
    expect(screen.getByText("Authorized Domain Views")).toBeTruthy();

    // Default: expanded (domains are visible with SSOT catalog labels)
    expect(screen.getByRole("link", { name: "Sales" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Business Operations" })).toBeTruthy();

    const collapseButton = screen.getByRole("button", { name: "Collapse Authorized Domain Views" });
    expect(collapseButton).toBeTruthy();
    // Chevron is not rotated in expanded state
    expect(collapseButton.querySelector("svg")?.getAttribute("class")).not.toContain("-rotate-90");

    // Click collapse
    fireEvent.click(collapseButton);

    // Links are unmounted
    expect(screen.queryByRole("link", { name: "Sales" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Founder" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Business Operations" })).toBeNull();

    const expandButton = screen.getByRole("button", { name: "Expand Authorized Domain Views" });
    expect(expandButton).toBeTruthy();
    expect(expandButton.querySelector("svg")?.getAttribute("class")).toContain("-rotate-90");

    // Click expand
    fireEvent.click(expandButton);

    // Links are visible again
    expect(screen.getByRole("link", { name: "Sales" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder" })).toBeTruthy();
  });

  it("normalizes accessibleDomains aliases (tas, people, hr, product-engineering, founder-ops)", () => {
    authState.user.accessibleDomains = ["tas", "hr", "product-engineering", "founder-ops", "legal"];
    render(<IASidebar />);

    expect(screen.getByRole("link", { name: "Technical Account Success" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Human Resources" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Technology" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Legal" })).toBeTruthy();
  });

  it("normalizes 'cs' alias to Customer Success in ia-sidebar.tsx", () => {
    authState.user.accessibleDomains = ["cs"];
    render(<IASidebar />);
    expect(screen.getByRole("link", { name: "Customer Success" })).toBeTruthy();

    cleanup();
    // But passing canonical 'account-success' works as expected
    authState.user.accessibleDomains = ["account-success"];
    render(<IASidebar />);
    expect(screen.getByRole("link", { name: "Customer Success" })).toBeTruthy();
  });

  it("preserves strict Canonical Workbook Catalog ordering regardless of input array order", () => {
    // Reverse/jumbled input order with canonical domain IDs
    authState.user.accessibleDomains = [
      "founderops",
      "legal",
      "finance",
      "humanresources",
      "productengineering",
      "support",
      "service",
      "technical-account-success",
      "account-success",
      "content",
      "marketing",
      "revops",
      "sales",
    ];

    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const domainLinks = Array.from(tree.querySelectorAll("a")).map((a) => a.textContent?.trim());

    // Expected canonical order with SSOT labels from ORG_SPINE_DOMAINS:
    // 1. Sales
    // 2. Revenue (revops)
    // 3. Marketing
    // 4. Content
    // 5. Customer Success (account-success)
    // 6. Technical Account Success (technical-account-success)
    // 7. Projects (service)
    // 8. Support
    // 9. Technology / Engineering
    // 10. Finance
    // 11. Human Resources
    // 12. Legal
    // 13. Founder (founderops)
    expect(domainLinks[0]).toBe("Sales");
    expect(domainLinks[1]).toBe("Revenue");
    expect(domainLinks[2]).toBe("Marketing");
    expect(domainLinks[3]).toBe("Content");
    expect(domainLinks[4]).toBe("Customer Success");
    expect(domainLinks[5]).toBe("Technical Account Success");
    expect(domainLinks[6]).toBe("Projects");
    expect(domainLinks[7]).toBe("Support");
    expect(domainLinks[8]).toBe("Technology");
    expect(domainLinks[9]).toBe("Finance");
    expect(domainLinks[10]).toBe("Human Resources");
    expect(domainLinks[11]).toBe("Legal");
    expect(domainLinks[12]).toBe("Founder");
  });

  it("highlights active domain view indicator matching current pathname", () => {
    navState.pathname = "/workspace/work/account-success/dashboard";
    authState.user.accessibleDomains = ["sales", "account-success"];

    render(<IASidebar />);

    const csLink = screen.getByRole("link", { name: "Customer Success" });
    expect(csLink.className).toContain("bg-white/20 text-white font-semibold");

    const salesLink = screen.getByRole("link", { name: "Sales" });
    expect(salesLink.className).not.toContain("bg-white/20 text-white font-semibold");
  });
});

/* ==========================================================================
 * SUITE 3: Intercept All 12 Personal Execution Lists Without 404s (R5.3)
 * ========================================================================== */

describe("Empirical Challenger: 3. Intercept All 12 Personal Execution Lists (R5.3)", () => {
  const IN_SHELL_EXECUTION_LISTS = [
    { slug: "goals", expectedTitle: "Goals & Objectives" },
    { slug: "deliverables", expectedTitle: "Deliverables & Milestones" },
    { slug: "follow-ups", expectedTitle: "Follow-ups & Actions" },
    { slug: "sla-commitments", expectedTitle: "SLA Commitments" },
    { slug: "calendar", expectedTitle: "Work Calendar" },
    { slug: "objects", expectedTitle: "Operational Objects" },
  ];

  IN_SHELL_EXECUTION_LISTS.forEach(({ slug, expectedTitle }) => {
    it(`[${slug}] intercepts and renders PersonalExecutionListView inside IAAppShell with zero 404s`, async () => {
      const loadRouteMock = vi.fn();

      const element = await renderWorkViewPage({
        params: Promise.resolve({ view: [slug] }),
        requestHeaders: new Headers(),
        loadRoute: loadRouteMock,
      });

      // loadRoute MUST NOT be called!
      expect(loadRouteMock).not.toHaveBeenCalled();

      render(element);

      // Verify execution list container rendered with expected testid and title
      const listContainer = screen.getByTestId(`execution-list-${slug}`);
      expect(listContainer).toBeTruthy();
      expect(screen.getByText(expectedTitle)).toBeTruthy();

      // Verify stats and items rendered
      expect(screen.getByText(/Active Items/)).toBeTruthy();
      expect(screen.getByRole("link", { name: /All Work/i }).getAttribute("href")).toBe("/workspace/work");
    });
  });

  const REDIRECT_EXECUTION_LISTS = [
    { slug: "inbox", destination: "/workspace/inbox" },
    { slug: "tasks", destination: "/workspace/tasks" },
    { slug: "queue", destination: "/workspace/queue" },
    { slug: "approvals", destination: "/workspace/approvals" },
    { slug: "notifications", destination: "/workspace/notifications" },
    { slug: "recent-work", destination: "/workspace/recents" },
    { slug: "recents", destination: "/workspace/recents" },
    { slug: "favorites", destination: "/workspace/favorites" },
  ];

  REDIRECT_EXECUTION_LISTS.forEach(({ slug, destination }) => {
    it(`[${slug}] redirects cleanly to canonical destination "${destination}" without calling loadRoute`, async () => {
      const loadRouteMock = vi.fn();

      await expect(
        renderWorkViewPage({
          params: Promise.resolve({ view: [slug] }),
          requestHeaders: new Headers(),
          loadRoute: loadRouteMock,
        })
      ).rejects.toThrow(`NEXT_REDIRECT:${destination}`);

      expect(loadRouteMock).not.toHaveBeenCalled();
      expect(navState.redirectSpy).toHaveBeenCalledWith(destination);
    });
  });
});

/* ==========================================================================
 * SUITE 4: Persistent In-Shell Platform & Admin Layouts (R5.4)
 * ========================================================================== */

describe("Empirical Challenger: 4. Persistent In-Shell Platform & Admin Layouts (R5.4)", () => {
  const childContent = <div data-testid="test-child">Child surface content</div>;

  describe("PlatformLayout (/platform/*)", () => {
    it("redirects unauthenticated (401) sessions to login using safe workspace entry path", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({ status: 401, user: null });

      // Default when no header is supplied
      await expect(PlatformLayout({ children: childContent })).rejects.toThrow(
        "NEXT_REDIRECT:/login?next=%2Fplatform"
      );

      // When WORKSPACE_PATH_HEADER is supplied with a valid workspace path
      headersMock.currentHeaders.set(WORKSPACE_PATH_HEADER, "/workspace/platform");
      await expect(PlatformLayout({ children: childContent })).rejects.toThrow(
        "NEXT_REDIRECT:/login?next=%2Fworkspace%2Fplatform"
      );
    });

    it("renders access denied alert when session lacks workspace membership (403)", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({ status: 403, user: null });

      render(await PlatformLayout({ children: childContent }));

      expect(screen.getByRole("alert")).toBeTruthy();
      expect(screen.getByText("Platform access denied")).toBeTruthy();
      expect(screen.queryByTestId("test-child")).toBeNull();
    });

    it("renders membership required alert when tenant is missing or needs selection", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({
        status: 200,
        user: { ...authState.user, tenantId: null, needsTenantSelection: true },
      });

      render(await PlatformLayout({ children: childContent }));

      expect(screen.getByRole("alert")).toBeTruthy();
      expect(screen.getByText("Workspace membership required")).toBeTruthy();
      expect(screen.queryByTestId("test-child")).toBeNull();
    });

    it("wraps authenticated children in DepartmentProvider & IAAppShell preserving persistent sidebar", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({
        status: 200,
        user: { ...authState.user, tenantId: "org-1", membershipRole: "member" },
      });

      render(await PlatformLayout({ children: childContent }));

      // Shell mounts both desktop and mobile sidebars with data-testid="ia-sidebar-blueprint"
      const sidebars = screen.getAllByTestId("ia-sidebar-blueprint");
      expect(sidebars.length).toBe(2);
      // Child content is rendered inside the shell
      expect(screen.getByTestId("test-child")).toBeTruthy();
    });
  });

  describe("AdminLayout (/admin/*)", () => {
    it("redirects unauthenticated (401) sessions to login with next=/admin", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({ status: 401, user: null });

      await expect(AdminLayout({ children: childContent })).rejects.toThrow(
        "NEXT_REDIRECT:/login?next=%2Fadmin"
      );
    });

    it("denies access to non-admin / non-owner members (membershipRole: 'member')", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({
        status: 200,
        user: { ...authState.user, membershipRole: "member" },
      });

      render(await AdminLayout({ children: childContent }));

      expect(screen.getByRole("alert")).toBeTruthy();
      expect(screen.getByText("Access denied")).toBeTruthy();
      expect(screen.queryByTestId("test-child")).toBeNull();
    });

    it("admits verified admin and wraps children in DepartmentProvider & IAAppShell", async () => {
      identityMock.readWorkspaceIdentity.mockResolvedValue({
        status: 200,
        user: { ...authState.user, membershipRole: "admin" },
      });

      render(await AdminLayout({ children: childContent }));

      const sidebars = screen.getAllByTestId("ia-sidebar-blueprint");
      expect(sidebars.length).toBe(2);
      expect(screen.getByTestId("test-child")).toBeTruthy();
    });
  });
});

/* ==========================================================================
 * SUITE 5: 9 BlueprintProfileMenu Links, SettingsSurface & next.config (R5.5)
 * ========================================================================== */

describe("Empirical Challenger: 5. Profile Menu Links, Settings Tabs & Redirects (R5.5)", () => {
  it("defines all 9 explicit Profile Menu redirects in next.config.mjs before wildcard catch-alls", async () => {
    const redirects = await nextConfig.redirects();

    const expectedRedirects = [
      { source: "/profile", destination: "/workspace/settings?tab=profile" },
      { source: "/profile/preferences", destination: "/workspace/settings?tab=preferences" },
      { source: "/profile/security", destination: "/workspace/settings?tab=security" },
      { source: "/personal/notes", destination: "/workspace/personal?tab=notes" },
      { source: "/personal/ai-memory", destination: "/workspace/settings?tab=ai-memory" },
      { source: "/personal/connected-accounts", destination: "/workspace/settings?tab=connected-accounts" },
      { source: "/work/notifications", destination: "/workspace/notifications" },
      { source: "/support", destination: "/workspace/settings?tab=support" },
      { source: "/logout", destination: "/api/auth/sign-out" },
    ];

    for (const exp of expectedRedirects) {
      const found = redirects.find((r: any) => r.source === exp.source);
      expect(found).toBeDefined();
      expect(found.destination).toBe(exp.destination);
    }
  });

  it("resolves all SettingsSurface TAB_ALIASES cleanly into their canonical sections", () => {
    const tabExpectations = [
      { tab: "profile", expectedHeading: "My Profile" },
      { tab: "my-profile", expectedHeading: "My Profile" },
      { tab: "preferences", expectedHeading: "Preferences" },
      { tab: "notifications", expectedHeading: "Notifications" },
      { tab: "security", expectedHeading: "Security & Sessions" },
      { tab: "security-sessions", expectedHeading: "Security & Sessions" },
      { tab: "ai-memory", expectedHeading: "Personal AI & Memory Preferences" },
      { tab: "connected-accounts", expectedText: "Manage the connections available to you." },
      { tab: "personal-connections", expectedText: "Manage the connections available to you." },
      { tab: "plan-usage", expectedHeading: "Plan & Usage" },
      { tab: "support", expectedHeading: "Help & Support" },
      { tab: "help-support", expectedHeading: "Help & Support" },
      { tab: "shortcuts", expectedHeading: "Keyboard shortcuts" },
      { tab: "org-general", expectedHeading: "Organization" },
      { tab: "org-connections", expectedText: "Connections available within your organization's permissions." },
      { tab: "membership", expectedHeading: "Membership" },
    ];

    for (const { tab, expectedHeading, expectedText } of tabExpectations) {
      cleanup();
      navState.searchParams = new URLSearchParams(`tab=${tab}`);
      render(<SettingsSurface />);

      if (expectedHeading) {
        expect(screen.getByRole("heading", { name: expectedHeading })).toBeTruthy();
      }
      if (expectedText) {
        expect(screen.getByText(expectedText)).toBeTruthy();
      }
    }
  });

  it("falls back to 'preferences' tab when given an unknown or empty tab query param", () => {
    navState.searchParams = new URLSearchParams("tab=invalid_random_tab_xyz");
    render(<SettingsSurface />);

    expect(screen.getByRole("heading", { name: "Preferences" })).toBeTruthy();
    expect(screen.getByText("Workspace preferences for this account.")).toBeTruthy();
  });

  it("filters settings sections interactively using search input", () => {
    render(<SettingsSurface />);

    const searchInput = screen.getByRole("textbox", { name: "Search settings" });
    fireEvent.change(searchInput, { target: { value: "Security" } });

    const nav = screen.getByRole("navigation", { name: "Settings sections" });
    expect(within(nav).getByRole("button", { name: "Security & Sessions" })).toBeTruthy();
    expect(within(nav).queryByRole("button", { name: "Preferences" })).toBeNull();

    // Search empty match
    fireEvent.change(searchInput, { target: { value: "completely_unmatched_query" } });
    expect(screen.getByText("No settings match your search.")).toBeTruthy();
  });
});
