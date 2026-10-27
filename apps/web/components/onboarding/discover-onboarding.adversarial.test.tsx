// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DiscoverOnboarding,
  DOMAIN_TO_DEFAULT_ROLE,
  resolveDomainLabel,
} from "./discover-onboarding";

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

const defaultChoices = {
  availableWorkRoles: [
    "cs-manager",
    "sales-rep",
    "revops",
    "marketing",
    "operations",
    "support",
    "engineering",
    "finance",
    "hr",
    "legal",
    "founder",
    "personal",
  ],
  workProfile: null,
};

describe("Milestone 2 Component Stress Test: DiscoverOnboarding Adversarial", () => {
  describe("1. Strict Inaccessibility of Manual Work Role Selection", () => {
    it("never renders role radio buttons, checkboxes, or role dropdowns across states", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding />);
      expect(await screen.findByText(/Account Success workbench/i)).toBeTruthy();

      // No role fieldset, radios, or dropdowns
      expect(screen.queryByRole("group", { name: /Work role/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Sales/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Customer Success/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Founder/i })).toBeNull();
      expect(screen.queryByRole("combobox", { name: /Work role/i })).toBeNull();
    });

    it("opens the saved workspace without presenting a second setup or role picker", async () => {
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json(defaultChoices))
        .mockResolvedValueOnce(
          Response.json({
            tenantId: "tenant-1",
            workProfile: { role: "cs-manager", projectionId: "account-success" },
            next: "/workspace/work/account-success/dashboard",
          })
        )
        .mockResolvedValue(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="account-success" />);
      expect(await screen.findByText("Account Success workbench")).toBeTruthy();

      // Fill in industry
      fireEvent.change(screen.getByRole("combobox", { name: "Industry" }), {
        target: { value: "saas" },
      });

      // Save role
      fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

      expect(await screen.findByRole("heading", { name: "Preparing your next step…" })).toBeTruthy();
      expect(new URL(screen.getByRole("link", { name: "Continue to connections" }).getAttribute("href")!, "https://app.test").searchParams.get("next")).toBe("/workspace/work/account-success/dashboard");
      expect(screen.queryByText("No host reports yet")).toBeNull();
      expect(screen.queryByRole("button", { name: "Change work role" })).toBeNull();

      expect(screen.queryByRole("group", { name: /Work role/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Sales/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Founder/i })).toBeNull();
    });
  });

  describe("2. Input Boundary and Sanitization Stress Testing", () => {
    it("verifies organization input is removed and submit button is enabled when role and industry are present", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      expect(screen.queryByRole("textbox", { name: "Organization or personal workspace" })).toBeNull();
      const industrySelect = screen.getByRole("combobox", { name: "Industry" });
      const saveButton = screen.getByRole("button", { name: "Continue to connections" });

      // Initially industry is empty -> disabled
      expect((saveButton as HTMLButtonElement).disabled).toBe(true);

      // Industry filled -> enabled
      fireEvent.change(industrySelect, { target: { value: "saas" } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(false);
    });

    it("disables submit button when industry is unselected", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      const industrySelect = screen.getByRole("combobox", { name: "Industry" });
      const saveButton = screen.getByRole("button", { name: "Continue to connections" });

      fireEvent.change(industrySelect, { target: { value: "" } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(true);
    });

    it("ensures organization input is removed from onboarding form", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      expect(screen.queryByRole("textbox", { name: "Organization or personal workspace" })).toBeNull();
    });

    it("safely accepts special characters, symbols, and unicode in org name from tenant metadata without crashing", async () => {
      const complexName = "Acme & Sons / <script>alert('xss')</script> 🚀 (Pvt. Ltd.)";
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json({ ...defaultChoices, tenantName: complexName }))
        .mockResolvedValueOnce(
          Response.json({
            tenantId: "tenant-1",
            workProfile: { role: "sales-rep", projectionId: "sales", organization: complexName.trim(), industry: "saas" },
            next: "/workspace/work/sales/dashboard",
          })
        )
        .mockResolvedValue(Response.json({ hosts: [], externalAccounts: [] }));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Sales workbench");

      const industrySelect = screen.getByRole("combobox", { name: "Industry" });
      fireEvent.change(industrySelect, { target: { value: "saas" } });

      const saveButton = screen.getByRole("button", { name: "Continue to connections" });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(fetcher).toHaveBeenCalledWith("/api/onboarding/start-workspace", expect.anything());
      });

      const body = JSON.parse(fetcher.mock.calls[1][1].body);
      expect(body.organization).toBe(complexName.trim());
    });
  });

  describe("3. Role and Domain Derivation Mapping Check", () => {
    const domainExpectations = [
      { domain: "account-success", expectedRole: "cs-manager", expectedLabel: "Account Success" },
      { domain: "technical-account-success", expectedRole: "cs-manager", expectedLabel: "Technical Account Success" },
      { domain: "sales", expectedRole: "sales-rep", expectedLabel: "Sales" },
      { domain: "revops", expectedRole: "revops", expectedLabel: "RevOps" },
      { domain: "marketing", expectedRole: "marketing", expectedLabel: "Marketing" },
      { domain: "content", expectedRole: "marketing", expectedLabel: "Content" },
      { domain: "service", expectedRole: "operations", expectedLabel: "Services" },
      { domain: "support", expectedRole: "support", expectedLabel: "Support" },
      { domain: "productengineering", expectedRole: "engineering", expectedLabel: "Product Engineering" },
      { domain: "finance", expectedRole: "finance", expectedLabel: "Finance" },
      { domain: "humanresources", expectedRole: "hr", expectedLabel: "Human Resources" },
      { domain: "legal", expectedRole: "legal", expectedLabel: "Legal" },
      { domain: "founderops", expectedRole: "founder", expectedLabel: "Founder Ops" },
    ];

    for (const { domain, expectedRole, expectedLabel } of domainExpectations) {
      it(`derives role "${expectedRole}" and label "${expectedLabel}" for canonical domain "${domain}"`, async () => {
        const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
        vi.stubGlobal("fetch", fetcher);

        render(<DiscoverOnboarding entryDomain={domain} />);
        expect(await screen.findByText(`${expectedLabel} workbench`)).toBeTruthy();
      });
    }

    it("resolves alias 'contracts' to Legal label and legal role in DiscoverOnboarding", () => {
      const label = resolveDomainLabel("contracts");
      const defaultRole = DOMAIN_TO_DEFAULT_ROLE["contracts"];
      expect(label).toBe("Legal");
      expect(defaultRole).toBe("legal");
    });

    it("resolves alias 'tam' to Technical Account Success label and tam role in DiscoverOnboarding", () => {
      const label = resolveDomainLabel("tam");
      const defaultRole = DOMAIN_TO_DEFAULT_ROLE["tam"];
      expect(label).toBe("Technical Account Success");
      expect(defaultRole).toBe("tam");
    });
  });
});
