// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  resolveCanonicalDepartment,
  extractDomainFromWorkPath,
} from "./department-provider";
import { IASidebar } from "../shell/ia-sidebar";
import { SettingsSurface } from "../settings/settings-surface";
import nextConfig from "../../next.config.mjs";

/* --------------------------------------------------------------------------
 * Mocks for Sidebar & Settings tests
 * -------------------------------------------------------------------------- */
const state = vi.hoisted(() => ({
  pathname: "/workspace/work/founder/dashboard",
  searchParams: new URLSearchParams(),
  resolved: true,
  profileState: undefined as undefined | "loading" | "ready" | "denied" | "unavailable",
  membershipRole: "owner",
  accessibleDomains: [] as string[],
  workViews: [] as Array<{ id: string; label: string; path: string }>,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => state.searchParams,
}));

vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => ({
  ...((await importOriginal()) as any),
  useAuthenticatedUser: () => ({
    user: {
      name: "Test User",
      email: "test@example.com",
      membershipRole: state.membershipRole,
      accessibleDomains: state.accessibleDomains,
      workProfile: { role: "founder", projectionId: "founderops" },
    },
    status: "authenticated",
    clearIdentity: vi.fn(),
    refreshIdentity: vi.fn(),
  }),
}));

vi.mock("@/components/providers/department-provider", async (importOriginal) => {
  const actual = (await importOriginal()) as any;
  return {
    ...actual,
    useDepartment: () => ({
      department: { slug: "founder", name: "Founder", color: "#0176d3" },
      isDepartmentResolved: state.resolved,
      profileState: state.profileState,
      profile: state.resolved
        ? {
            projectionId: "founderops",
            navigation: {
              common: [
                { id: "home", label: "Home", href: "/workspace/home", group: "home" },
                { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" },
              ],
              work: state.workViews,
              ecosystem: [],
              platform: [],
            },
          }
        : null,
    }),
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  state.pathname = "/workspace/work/founder/dashboard";
  state.searchParams = new URLSearchParams();
  state.resolved = true;
  state.profileState = undefined;
  state.membershipRole = "owner";
  state.accessibleDomains = [];
  state.workViews = [];
});

/* ==========================================================================
 * SUITE 1: resolveCanonicalDepartment & extractDomainFromWorkPath Edge Cases
 * ========================================================================== */
describe("Adversarial: resolveCanonicalDepartment & extractDomainFromWorkPath", () => {
  describe("1.1 resolveCanonicalDepartment canonical domains and aliases", () => {
    const CANONICAL_MAPPINGS: Array<[string, string]> = [
      // Sales
      ["sales", "sales"],
      ["SALES", "sales"],
      ["  sales  ", "sales"],
      // RevOps
      ["revops", "revops"],
      ["revenue", "revops"],
      ["RevOps", "revops"],
      // Marketing & Content
      ["marketing", "marketing"],
      ["content", "content"],
      // CS & TAS
      ["cs", "account-success"],
      ["customer-success", "account-success"],
      ["customer_success", "account-success"],
      ["account-success", "account-success"],
      ["account_success", "account-success"],
      ["tas", "technical-account-success"],
      ["tam", "technical-account-success"],
      ["technical-success", "technical-account-success"],
      ["technical-account-success", "technical-account-success"],
      ["technical_account_success", "technical-account-success"],
      // Service & Support
      ["service", "service"],
      ["support", "support"],
      // Engineering / Product Engineering
      ["engineering", "productengineering"],
      ["product-engineering", "productengineering"],
      ["product_engineering", "productengineering"],
      ["eng", "productengineering"],
      ["productengineering", "productengineering"],
      // Operations
      ["operations", "operations"],
      ["ops", "ops"],
      ["businessops", "operations"],
      ["bizops", "operations"],
      // Finance
      ["finance", "finance"],
      // Human Resources
      ["hr", "humanresources"],
      ["humanresources", "humanresources"],
      // Legal
      ["legal", "legal"],
      ["contracts", "legal"],
      ["compliance", "legal"],
      ["counsel", "legal"],
      // Founder
      ["founder", "founderops"],
      ["founderops", "founderops"],
      ["founder-ops", "founderops"],
      ["founder_ops", "founderops"],
    ];

    it.each(CANONICAL_MAPPINGS)("resolves '%s' -> '%s'", (input, expected) => {
      expect(resolveCanonicalDepartment(input)).toBe(expected);
    });

    it("verifies unmapped domain forms return null by specification", () => {
      // "human-resources" / "human_resources" are not in CANONICAL_DEPARTMENT_ALIASES (only "hr" and "humanresources")
      expect(resolveCanonicalDepartment("human-resources")).toBeNull();
      expect(resolveCanonicalDepartment("human_resources")).toBeNull();
      // "business-ops" / "business_ops" are not in CANONICAL_DEPARTMENT_ALIASES (only "businessops", "bizops", "operations", "ops")
      expect(resolveCanonicalDepartment("business-ops")).toBeNull();
      expect(resolveCanonicalDepartment("business_ops")).toBeNull();
    });
  });

  describe("1.2 resolveCanonicalDepartment edge and malformed inputs", () => {
    it("handles null, undefined, empty, and whitespace-only strings gracefully", () => {
      expect(resolveCanonicalDepartment(null)).toBeNull();
      expect(resolveCanonicalDepartment(undefined)).toBeNull();
      expect(resolveCanonicalDepartment("")).toBeNull();
      expect(resolveCanonicalDepartment("   ")).toBeNull();
      expect(resolveCanonicalDepartment("\t\n")).toBeNull();
    });

    it("returns null for unknown, fabricated, or hostile inputs", () => {
      expect(resolveCanonicalDepartment("unknown-department-xyz")).toBeNull();
      expect(resolveCanonicalDepartment("root")).toBeNull();
      expect(resolveCanonicalDepartment("admin")).toBeNull();
      expect(resolveCanonicalDepartment("../etc/passwd")).toBeNull();
      expect(resolveCanonicalDepartment("<script>alert(1)</script>")).toBeNull();
      expect(resolveCanonicalDepartment("SELECT * FROM departments")).toBeNull();
    });

    it("guards against JavaScript prototype property lookup vulnerability on object dictionaries", () => {
      // Prototype safety: resolveCanonicalDepartment uses Object.prototype.hasOwnProperty.call,
      // so 'constructor' safely returns null.
      const constructorResult = resolveCanonicalDepartment("constructor");
      expect(constructorResult).toBeNull();
    });

    it("returns null when domain candidate contains unstripped query params or hash", () => {
      // Direct candidate strings that include ? or #
      expect(resolveCanonicalDepartment("sales?tab=overview")).toBeNull();
      expect(resolveCanonicalDepartment("sales#details")).toBeNull();
      expect(resolveCanonicalDepartment("cs?action=inspect")).toBeNull();
    });
  });

  describe("1.3 extractDomainFromWorkPath path extraction and boundary resilience", () => {
    it("extracts canonical domain from standard work paths", () => {
      expect(extractDomainFromWorkPath("/workspace/work/sales")).toBe("sales");
      expect(extractDomainFromWorkPath("/workspace/work/sales/pipeline")).toBe("sales");
      expect(extractDomainFromWorkPath("/workspace/work/revenue/analytics")).toBe("revops");
      expect(extractDomainFromWorkPath("/workspace/work/cs/accounts/acc_123")).toBe("account-success");
      expect(extractDomainFromWorkPath("/workspace/work/tas/health")).toBe("technical-account-success");
      expect(extractDomainFromWorkPath("/workspace/work/product-engineering/sprint")).toBe("productengineering");
      expect(extractDomainFromWorkPath("/workspace/work/founder_ops/okrs")).toBe("founderops");
      expect(extractDomainFromWorkPath("/workspace/work/bizops/vendors")).toBe("operations");
      expect(extractDomainFromWorkPath("/workspace/work/hr/onboarding")).toBe("humanresources");
      expect(extractDomainFromWorkPath("/workspace/work/contracts/nda")).toBe("legal");
    });

    it("handles paths with subpaths, query parameters, or hash anchors", () => {
      // Subpath with query parameter
      expect(extractDomainFromWorkPath("/workspace/work/sales/pipeline?view=kanban&sort=asc")).toBe("sales");
      // Subpath with hash anchor
      expect(extractDomainFromWorkPath("/workspace/work/marketing/campaigns#active-q4")).toBe("marketing");
      // Subpath with both query and hash
      expect(extractDomainFromWorkPath("/workspace/work/account-success/dashboard?mode=table#row-12")).toBe("account-success");
    });

    it("rejects non-work and malformed workspace paths", () => {
      expect(extractDomainFromWorkPath("/workspace")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/inbox")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/tasks")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/settings")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/personal/notes")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work/")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work//pipeline")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work/unknown-domain/dashboard")).toBeNull();
      expect(extractDomainFromWorkPath("/other-app/work/sales")).toBeNull();
      expect(extractDomainFromWorkPath("")).toBeNull();
    });

    it("safely handles path traversal and special characters in work path", () => {
      expect(extractDomainFromWorkPath("/workspace/work/../admin")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work/.../test")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work/%2e%2e/admin")).toBeNull();
      expect(extractDomainFromWorkPath("/workspace/work/<svg>/dashboard")).toBeNull();
    });
  });
});

/* ==========================================================================
 * SUITE 2: ia-sidebar accessibleDomains Filtering & Workbook Ordering (R5.2)
 * ========================================================================== */
describe("Adversarial: ia-sidebar accessibleDomains & Workbook Ordering", () => {
  it("renders empty tree when accessibleDomains is empty and no work views present", () => {
    state.accessibleDomains = [];
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    expect(tree).toBeTruthy();
    // Tree container is present, but no domain links rendered inside it
    expect(tree.querySelectorAll("a").length).toBe(0);
  });

  it("filters out unknown, fabricated, and malicious domain strings in accessibleDomains", () => {
    state.accessibleDomains = [
      "unknown-domain",
      "hacker-ops",
      "<script>alert(1)</script>",
      "",
      "   ",
      "sales",
    ];
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const domainLinks = tree.querySelectorAll("a");
    expect(domainLinks.length).toBe(1);
    expect(domainLinks[0].textContent).toContain("Sales");
    expect(domainLinks[0].getAttribute("href")).toBe("/workspace/work/sales/dashboard");
  });

  it("normalizes domain aliases in accessibleDomains and renders canonical names", () => {
    state.accessibleDomains = [
      "hr",
      "product-engineering",
      "tas",
      "founder-ops",
      "people",
    ];
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const linkTexts = Array.from(tree.querySelectorAll("a")).map((a) => a.textContent?.trim());

    // Aliases mapped:
    // tas -> Technical Account Success
    // product-engineering -> Product & Engineering
    // hr / people -> Human Resources
    // founder-ops -> Founder
    expect(linkTexts).toContain("Technical Account Success");
    expect(linkTexts).toContain("Product & Engineering");
    expect(linkTexts).toContain("Human Resources");
    expect(linkTexts).toContain("Founder");

    // "people" and "hr" must deduplicate to single "Human Resources"
    const hrCount = linkTexts.filter((t) => t === "Human Resources").length;
    expect(hrCount).toBe(1);
  });

  it("deduplicates case variations and whitespace in accessibleDomains", () => {
    state.accessibleDomains = [
      "sales",
      "Sales",
      "SALES",
      "  sales  ",
      "finance",
      "FINANCE",
    ];
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const linkTexts = Array.from(tree.querySelectorAll("a")).map((a) => a.textContent?.trim());

    expect(linkTexts.filter((t) => t === "Sales").length).toBe(1);
    expect(linkTexts.filter((t) => t === "Finance").length).toBe(1);
    expect(linkTexts.length).toBe(2);
  });

  it("preserves exact canonical workbook order regardless of accessibleDomains input order", () => {
    // Provide domains in reverse / completely scrambled order
    state.accessibleDomains = [
      "founderops",
      "legal",
      "humanresources",
      "finance",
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
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const domainLabels = Array.from(tree.querySelectorAll("a")).map((a) => a.textContent?.trim());

    // Expected exact canonical workbook ordering (1..13):
    // 1. Sales
    // 2. Revenue (revops)
    // 3. Marketing
    // 4. Content
    // 5. Customer Success (account-success)
    // 6. Technical Account Success (technical-account-success)
    // 7. Services (service)
    // 8. Support
    // 9. Product & Engineering (productengineering)
    // 10. Finance
    // 11. Human Resources (humanresources)
    // 12. Legal
    // 13. Founder (founderops)
    expect(domainLabels).toEqual([
      "Sales",
      "Revenue",
      "Marketing",
      "Content",
      "Customer Success",
      "Technical Account Success",
      "Services",
      "Support",
      "Product & Engineering",
      "Finance",
      "Human Resources",
      "Legal",
      "Founder",
    ]);
  });

  it("maintains collapsible toggle state and accessibility attributes (R5.2)", () => {
    state.accessibleDomains = ["sales", "marketing"];
    state.workViews = [];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    const toggleButton = screen.getByRole("button", { name: /Authorized Domain Views/ });

    // Initially expanded
    expect(toggleButton.getAttribute("aria-label")).toBe("Collapse Authorized Domain Views");
    expect(tree.querySelectorAll("a").length).toBe(2);

    // Click to collapse
    fireEvent.click(toggleButton);
    expect(toggleButton.getAttribute("aria-label")).toBe("Expand Authorized Domain Views");
    expect(tree.querySelectorAll("a").length).toBe(0);

    // Click to expand again
    fireEvent.click(toggleButton);
    expect(toggleButton.getAttribute("aria-label")).toBe("Collapse Authorized Domain Views");
    expect(tree.querySelectorAll("a").length).toBe(2);
  });
});

/* ==========================================================================
 * SUITE 3: SettingsSurface Tab Resolution & Alias Normalization (R5.5)
 * ========================================================================== */
describe("Adversarial: SettingsSurface Tab Aliases & Unknown Fallbacks", () => {
  const ALIAS_CASES: Array<[string, string]> = [
    ["profile", "My Profile"],
    ["my-profile", "My Profile"],
    ["preferences", "Preferences"],
    ["notifications", "Notifications"],
    ["security", "Security & Sessions"],
    ["security-sessions", "Security & Sessions"],
    ["ai-memory", "Personal AI & Memory Preferences"],
    ["connected-accounts", "Connected Accounts"],
    ["personal-connections", "Connected Accounts"],
    ["plan-usage", "Plan & Usage"],
    ["support", "Help & Support"],
    ["help-support", "Help & Support"],
    ["shortcuts", "Keyboard shortcuts"],
    ["org-general", "General"],
    ["org-connections", "Connections"],
    ["membership", "Membership"],
  ];

  it.each(ALIAS_CASES)("resolves tab '%s' and activates button '%s'", (alias, expectedButtonLabel) => {
    state.searchParams = new URLSearchParams({ tab: alias });
    const { container } = render(<SettingsSurface />);

    const activeButton = container.querySelector('button[aria-current="true"]');
    expect(activeButton).not.toBeNull();
    expect(activeButton?.textContent).toContain(expectedButtonLabel);
  });

  it("falls back to 'preferences' tab when query tab is unknown or empty", () => {
    state.searchParams = new URLSearchParams({ tab: "unknown-tab-foo-bar" });
    const { container } = render(<SettingsSurface />);

    const activeButton = container.querySelector('button[aria-current="true"]');
    expect(activeButton).not.toBeNull();
    expect(activeButton?.textContent).toContain("Preferences");
  });

  it("guards against TAB_ALIASES prototype property lookup on __proto__ and falls back to preferences", () => {
    // When ?tab=__proto__ is passed, resolveTabAlias safely rejects prototype property and falls back to preferences.
    state.searchParams = new URLSearchParams({ tab: "__proto__" });
    const { container } = render(<SettingsSurface />);

    const activeButton = container.querySelector('button[aria-current="true"]');
    expect(activeButton).not.toBeNull();
    expect(activeButton?.textContent).toContain("Preferences");
  });

  it("respects initialTab prop over default when provided", () => {
    const { container } = render(<SettingsSurface initialTab="security" />);
    const activeButton = container.querySelector('button[aria-current="true"]');
    expect(activeButton).not.toBeNull();
    expect(activeButton?.textContent).toContain("Security & Sessions");
    expect(screen.getByRole("heading", { name: "Security & Sessions" })).toBeTruthy();
  });
});

/* ==========================================================================
 * SUITE 4: next.config.mjs Redirect Rules Loop Detection & Safety
 * ========================================================================== */
describe("Adversarial: next.config.mjs Redirect Rules Loop Detection & Safety", () => {
  it("compiles redirect list and verifies integrity of all redirect rules", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects();
    expect(Array.isArray(redirects)).toBe(true);
    expect(redirects.length).toBeGreaterThan(30);

    for (const rule of redirects) {
      expect(rule.source).toMatch(/^\//);
      expect(rule.destination).toBeDefined();
      expect(typeof rule.permanent).toBe("boolean");
    }
  });

  it("verifies the 9 BlueprintProfileMenu redirect targets are correctly structured (R5.5)", async () => {
    const redirects = await nextConfig.redirects();
    const redirectMap = new Map(redirects.map((r: any) => [r.source, r]));

    // All 9 redirects required by R5.5
    const expectedRules = [
      ["/profile", "/workspace/settings?tab=profile", true],
      ["/profile/preferences", "/workspace/settings?tab=preferences", true],
      ["/profile/security", "/workspace/settings?tab=security", true],
      ["/personal/notes", "/workspace/personal?tab=notes", true],
      ["/personal/ai-memory", "/workspace/settings?tab=ai-memory", true],
      ["/personal/connected-accounts", "/workspace/settings?tab=connected-accounts", true],
      ["/work/notifications", "/workspace/notifications", true],
      ["/support", "/workspace/settings?tab=support", true],
      ["/logout", "/api/auth/sign-out", false],
    ] as const;

    for (const [source, dest, perm] of expectedRules) {
      const rule = redirectMap.get(source);
      expect(rule).toBeDefined();
      expect(rule.destination).toBe(dest);
      expect(rule.permanent).toBe(perm);
    }
  });

  it("guarantees zero infinite redirect loops across all redirect rules", async () => {
    const redirects = await nextConfig.redirects();

    // Map exact sources and wildcard patterns
    const exactRules = new Map<string, string>();
    for (const r of redirects) {
      if (!r.source.includes(":")) {
        exactRules.set(r.source, r.destination);
      }
    }

    // Verify that following any redirect chain terminates in <= 3 hops and never loops
    for (const [source, destination] of exactRules.entries()) {
      const visited = new Set<string>([source]);
      let currentPath = destination.split(/[?#]/)[0];
      let hops = 0;

      while (exactRules.has(currentPath)) {
        hops++;
        expect(hops).toBeLessThan(4); // No chain should ever exceed 3 hops
        expect(visited.has(currentPath)).toBe(false); // No loop!
        visited.add(currentPath);
        currentPath = exactRules.get(currentPath)!.split(/[?#]/)[0];
      }
    }
  });

  it("ensures specific M3 destinations do not redirect back or loop", async () => {
    const redirects = await nextConfig.redirects();
    const sources = new Set(redirects.map((r: any) => r.source));

    // The primary destination routes for M3
    const destinations = [
      "/workspace/settings",
      "/workspace/personal",
      "/workspace/notifications",
      "/workspace/inbox",
      "/workspace/tasks",
      "/workspace/queue",
      "/workspace/approvals",
      "/workspace/work",
      "/api/auth/sign-out",
    ];

    for (const dest of destinations) {
      // Destination base paths must NOT be configured as exact redirect sources
      expect(sources.has(dest)).toBe(false);
    }
  });

  it("checks ordering: specific redirects precede general catch-alls", async () => {
    const redirects = await nextConfig.redirects();
    const sources = redirects.map((r: any) => r.source);

    // /work/notifications must precede /work/:path*
    const workNotifIndex = sources.indexOf("/work/notifications");
    const workWildcardIndex = sources.indexOf("/work/:path*");
    expect(workNotifIndex).toBeGreaterThan(-1);
    expect(workWildcardIndex).toBeGreaterThan(-1);
    expect(workNotifIndex).toBeLessThan(workWildcardIndex);

    // /personal/notes, /personal/ai-memory, etc. must precede /personal/:path*
    const personalNotesIndex = sources.indexOf("/personal/notes");
    const personalWildcardIndex = sources.indexOf("/personal/:path*");
    expect(personalNotesIndex).toBeGreaterThan(-1);
    expect(personalWildcardIndex).toBeGreaterThan(-1);
    expect(personalNotesIndex).toBeLessThan(personalWildcardIndex);
  });
});
