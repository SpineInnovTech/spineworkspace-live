// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoverOnboarding, DOMAIN_TO_DEFAULT_ROLE, resolveDomainLabel } from "./discover-onboarding";
import { WORK_ROLE_OPTIONS } from "@spineworkspace/workbench-config";

const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const ALL_ROLES = WORK_ROLE_OPTIONS.map((o) => o.role);

function fillFormContext() {
  fireEvent.change(screen.getByRole("combobox", { name: "Industry" }), {
    target: { value: "saas" },
  });
}

describe("Empirical Challenger: Milestone 2 — Domain-Driven Onboarding & Operating Model (R4)", () => {
  const CANONICAL_DOMAINS = [
    { domain: "account-success", expectedLabel: "Account Success", expectedRole: "cs-manager", expectedRedirect: "/workspace/work/account-success/dashboard" },
    { domain: "technical-account-success", expectedLabel: "Technical Account Success", expectedRole: "tam", expectedRedirect: "/workspace/work/technical-account-success/dashboard" },
    { domain: "sales", expectedLabel: "Sales", expectedRole: "sales-rep", expectedRedirect: "/workspace/work/sales/dashboard" },
    { domain: "revops", expectedLabel: "RevOps", expectedRole: "revops", expectedRedirect: "/workspace/work/revops/dashboard" },
    { domain: "marketing", expectedLabel: "Marketing", expectedRole: "marketing", expectedRedirect: "/workspace/work/marketing/dashboard" },
    { domain: "content", expectedLabel: "Content", expectedRole: "content", expectedRedirect: "/workspace/work/content/dashboard" },
    { domain: "service", expectedLabel: "Services", expectedRole: "service", expectedRedirect: "/workspace/work/service/dashboard" },
    { domain: "support", expectedLabel: "Support", expectedRole: "support", expectedRedirect: "/workspace/work/support/dashboard" },
    { domain: "productengineering", expectedLabel: "Product Engineering", expectedRole: "engineering", expectedRedirect: "/workspace/work/productengineering/dashboard" },
    { domain: "finance", expectedLabel: "Finance", expectedRole: "finance", expectedRedirect: "/workspace/work/finance/dashboard" },
    { domain: "humanresources", expectedLabel: "Human Resources", expectedRole: "hr", expectedRedirect: "/workspace/work/humanresources/dashboard" },
    { domain: "legal", expectedLabel: "Legal", expectedRole: "legal", expectedRedirect: "/workspace/work/legal/dashboard" },
    { domain: "founderops", expectedLabel: "Founder Ops", expectedRole: "founder", expectedRedirect: "/workspace/work/founderops/dashboard" },
  ];

  /* --------------------------------------------------------------------------
   * 1. All 13 Canonical Domains Resolution, Role Mapping & Direct Redirection
   * -------------------------------------------------------------------------- */
  describe("1. All 13 Canonical Domains: Zero Role Picker & Direct Redirection", () => {
    CANONICAL_DOMAINS.forEach(({ domain, expectedLabel, expectedRole, expectedRedirect }) => {
      it(`[${domain}] renders solution pill "${expectedLabel}", auto-derives role "${expectedRole}", and redirects directly`, async () => {
        const fetcher = vi.fn()
          .mockResolvedValueOnce(Response.json({
            availableWorkRoles: ALL_ROLES,
            workProfile: null,
            membershipRole: "member",
          }))
          .mockResolvedValueOnce(Response.json({
            tenantId: "tenant-123",
            workProfile: { role: expectedRole, projectionId: domain, industry: "saas" },
            next: expectedRedirect,
          }))
          .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
        vi.stubGlobal("fetch", fetcher);

        render(<DiscoverOnboarding entryDomain={domain} />);

        // 1. Solution workbench pill is rendered
        expect(await screen.findByText(`${expectedLabel} workbench`)).toBeTruthy();

        // 2. Manual role selection grid is completely absent
        expect(screen.queryByRole("heading", { name: /Choose your work role/i })).toBeNull();
        expect(screen.queryByRole("radio", { name: /Customer Success/i })).toBeNull();
        expect(screen.queryByRole("radio", { name: /Sales Representative/i })).toBeNull();
        expect(screen.queryByRole("radio", { name: /Founder/i })).toBeNull();

        // 3. Submit and verify direct routing
        fillFormContext();
        const submitBtn = screen.getByRole("button", { name: /Continue to connections/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
          expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe(expectedRedirect);
        });

        // Verify payload sent to /api/onboarding/start-workspace
        expect(fetcher.mock.calls[1][0]).toBe("/api/onboarding/start-workspace");
        const body = JSON.parse(fetcher.mock.calls[1][1].body);
        const expectedPayload: Record<string, unknown> = {
          role: expectedRole,
          industry: "saas",
          entryDomain: domain,
        };
        expect(body).toEqual(expectedPayload);
      });
    });

    it("maps domain aliases correctly (cs -> account-success, engineering -> productengineering, hr -> humanresources)", async () => {
      const aliasTests = [
        { alias: "cs", expectedLabel: "Account Success", expectedDomain: "account-success", expectedRole: "cs-manager", redirect: "/workspace/work/account-success/dashboard" },
        { alias: "engineering", expectedLabel: "Product Engineering", expectedDomain: "productengineering", expectedRole: "engineering", redirect: "/workspace/work/productengineering/dashboard" },
        { alias: "hr", expectedLabel: "Human Resources", expectedDomain: "humanresources", expectedRole: "hr", redirect: "/workspace/work/humanresources/dashboard" },
      ];

      for (const t of aliasTests) {
        cleanup();
        navigation.replace.mockClear();
        const fetcher = vi.fn()
          .mockResolvedValueOnce(Response.json({ availableWorkRoles: ALL_ROLES, workProfile: null, membershipRole: "member" }))
          .mockResolvedValueOnce(Response.json({
            tenantId: "tenant-123",
            workProfile: { role: t.expectedRole, projectionId: t.expectedDomain },
            next: t.redirect,
          }))
          .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
        vi.stubGlobal("fetch", fetcher);

        render(<DiscoverOnboarding entryDomain={t.alias} />);
        expect(await screen.findByText(`${t.expectedLabel} workbench`)).toBeTruthy();

        fillFormContext();
        fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

        await waitFor(() => {
          expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe(t.redirect);
        });

        const body = JSON.parse(fetcher.mock.calls[1][1].body);
        expect(body.entryDomain).toBe(t.expectedDomain);
        expect(body.role).toBe(t.expectedRole);
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 2. Operating Model Selection: Owner vs Member
   * -------------------------------------------------------------------------- */
  describe("2. Operating Model Selection: Owner Interactive vs Member Read-Only", () => {
    it("renders interactive operating model radio group for owner with product & services options", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({
          availableWorkRoles: ALL_ROLES,
          workProfile: null,
          membershipRole: "owner",
          operatingProfile: null,
        }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "founder", projectionId: "founderops" },
          next: "/workspace/work/founderops/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="founderops" />);
      await screen.findByText("Founder Ops workbench");

      // Legend present
      expect(screen.getByText("Organization operating model")).toBeTruthy();

      const productRadio = screen.getByRole("radio", { name: /Product Organization/i }) as HTMLInputElement;
      const servicesRadio = screen.getByRole("radio", { name: /Services Organization/i }) as HTMLInputElement;

      // Product is default
      expect(productRadio.checked).toBe(true);
      expect(servicesRadio.checked).toBe(false);

      // Select Services
      fireEvent.click(servicesRadio);
      expect(servicesRadio.checked).toBe(true);
      expect(productRadio.checked).toBe(false);

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/founderops/dashboard");
      });

      const body = JSON.parse(fetcher.mock.calls[1][1].body);
      expect(body.operatingProfile).toEqual({ offeringCategory: "services" });
    });

    it("resumes/inherits pre-existing operatingProfile category read-only for returning owner/admin (State 2)", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json({
        availableWorkRoles: ALL_ROLES,
        workProfile: null,
        membershipRole: "admin",
        operatingProfile: { primary_category: "services" },
      }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="founderops" />);
      await screen.findByText("Founder Ops workbench");

      expect(screen.queryByRole("radio", { name: /Services Organization/i })).toBeNull();
      expect(screen.getByText("Organization operating model:")).toBeTruthy();
      expect(screen.getByText("Services Organization")).toBeTruthy();
    });

    it("renders read-only operating model badge and suppresses radio picker for invited member", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({
          availableWorkRoles: ALL_ROLES,
          workProfile: null,
          membershipRole: "member",
          operatingProfile: { primary_category: "services" },
        }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "sales-rep", projectionId: "sales" },
          next: "/workspace/work/sales/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      // Verify ZERO radio buttons rendered
      expect(screen.queryByRole("radio", { name: /Product Organization/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Services Organization/i })).toBeNull();

      // Verify read-only display
      expect(screen.getByText("Organization operating model:")).toBeTruthy();
      expect(screen.getByText("Services Organization")).toBeTruthy();

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
      });

      // Member does NOT include operatingProfile in payload
      const body = JSON.parse(fetcher.mock.calls[1][1].body);
      expect(body.operatingProfile).toBeUndefined();
    });

    it("renders cleanly without errors when member has operatingProfile: null", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json({
        availableWorkRoles: ALL_ROLES,
        workProfile: null,
        membershipRole: "member",
        operatingProfile: null,
      }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      // Neither radio buttons nor badge should exist
      expect(screen.queryByRole("radio", { name: /Product Organization/i })).toBeNull();
      expect(screen.queryByText("Organization operating model:")).toBeNull();
    });
  });

  /* --------------------------------------------------------------------------
   * 3. Redirect Paths & Open Redirect Defense
   * -------------------------------------------------------------------------- */
  describe("3. Redirect Path Verification & Open Redirect Hardening", () => {
    it("falls back to domain dashboard when nextPath points to an external URL (open redirect attempt)", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({ availableWorkRoles: ALL_ROLES, workProfile: null, membershipRole: "member" }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "sales-rep", projectionId: "sales" },
          next: "/workspace/work/sales/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" nextPath="https://evil.com/phish" />);
      await screen.findByText("Sales workbench");

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        // Must reject evil.com and redirect to /workspace/work/sales/dashboard
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
      });
    });

    it("falls back to domain dashboard when nextPath points to a different work domain (domain cross-contamination defense)", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({ availableWorkRoles: ALL_ROLES, workProfile: null, membershipRole: "member" }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "sales-rep", projectionId: "sales" },
          next: "/workspace/work/sales/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      // Entry domain is sales, but nextPath specifies engineering
      render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/productengineering/sprints" />);
      await screen.findByText("Sales workbench");

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        // Falls back to sales dashboard
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
      });
    });

    it("preserves safe intra-domain nextPath", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({ availableWorkRoles: ALL_ROLES, workProfile: null, membershipRole: "member" }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "sales-rep", projectionId: "sales" },
          next: "/workspace/work/sales/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/sales/pipeline" />);
      await screen.findByText("Sales workbench");

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/pipeline");
      });
    });

    it("preserves safe non-work workspace nextPath (e.g. /workspace/settings)", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({ availableWorkRoles: ALL_ROLES, workProfile: null, membershipRole: "member" }))
        .mockResolvedValueOnce(Response.json({
          tenantId: "tenant-123",
          workProfile: { role: "sales-rep", projectionId: "sales" },
          next: "/workspace/work/sales/dashboard",
        }))
        .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/settings" />);
      await screen.findByText("Sales workbench");

      fillFormContext();
      fireEvent.click(screen.getByRole("button", { name: /Continue to connections/i }));

      await waitFor(() => {
        expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/settings");
      });
    });
  });
});
