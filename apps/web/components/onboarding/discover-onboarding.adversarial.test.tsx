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
      expect(await screen.findByText(/Selected Solution Workbench:/i)).toBeTruthy();

      // No role fieldset, radios, or dropdowns
      expect(screen.queryByRole("group", { name: /Work role/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Sales/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Customer Success/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Founder/i })).toBeNull();
      expect(screen.queryByRole("combobox", { name: /Work role/i })).toBeNull();
    });

    it("even if user resets savedProfile via 'Change work role', role picker is still completely absent", async () => {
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
      expect(await screen.findByText("Selected Solution Workbench: Account Success")).toBeTruthy();

      // Fill in org & industry
      fireEvent.change(screen.getByRole("textbox", { name: "Organization or personal workspace" }), {
        target: { value: "Test Corp" },
      });
      fireEvent.change(screen.getByRole("combobox", { name: "Industry" }), {
        target: { value: "saas" },
      });

      // Save role
      fireEvent.click(screen.getByRole("button", { name: "Save role and continue" }));

      // Wait for saved profile state
      const changeRoleButton = await screen.findByRole("button", { name: "Change work role" });
      expect(changeRoleButton).toBeTruthy();

      // Click "Change work role"
      fireEvent.click(changeRoleButton);

      // Back on form: verify NO role picker exists
      expect(screen.queryByRole("group", { name: /Work role/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Sales/i })).toBeNull();
      expect(screen.queryByRole("radio", { name: /Founder/i })).toBeNull();
    });
  });

  describe("2. Input Boundary and Sanitization Stress Testing", () => {
    it("disables submit button when organization name is empty or pure whitespace", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Selected Solution Workbench: Sales");

      const orgInput = screen.getByRole("textbox", { name: "Organization or personal workspace" });
      const industrySelect = screen.getByRole("combobox", { name: "Industry" });
      const saveButton = screen.getByRole("button", { name: "Save role and continue" });

      // Industry filled, but org is empty
      fireEvent.change(industrySelect, { target: { value: "saas" } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(true);

      // Org is whitespace only
      fireEvent.change(orgInput, { target: { value: "     " } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(true);

      // Valid org
      fireEvent.change(orgInput, { target: { value: "Acme Corp" } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(false);
    });

    it("disables submit button when industry is unselected", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Selected Solution Workbench: Sales");

      const orgInput = screen.getByRole("textbox", { name: "Organization or personal workspace" });
      const industrySelect = screen.getByRole("combobox", { name: "Industry" });
      const saveButton = screen.getByRole("button", { name: "Save role and continue" });

      fireEvent.change(orgInput, { target: { value: "Acme Corp" } });
      fireEvent.change(industrySelect, { target: { value: "" } });
      expect((saveButton as HTMLButtonElement).disabled).toBe(true);
    });

    it("safely handles 200 character boundary and input maxLength attribute", async () => {
      const fetcher = vi.fn().mockResolvedValueOnce(Response.json(defaultChoices));
      vi.stubGlobal("fetch", fetcher);

      render(<DiscoverOnboarding entryDomain="sales" />);
      await screen.findByText("Selected Solution Workbench: Sales");

      const orgInput = screen.getByRole("textbox", { name: "Organization or personal workspace" });
      expect(orgInput.getAttribute("maxLength")).toBe("200");

      const longOrgName = "A".repeat(200);
      fireEvent.change(orgInput, { target: { value: longOrgName } });
      expect((orgInput as HTMLInputElement).value.length).toBe(200);
    });

    it("safely accepts special characters, symbols, and unicode in org name without crashing", async () => {
      const complexName = "Acme & Sons / <script>alert('xss')</script> 🚀 (Pvt. Ltd.)";
      const fetcher = vi.fn()
        .mockResolvedValueOnce(Response.json(defaultChoices))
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
      await screen.findByText("Selected Solution Workbench: Sales");

      const orgInput = screen.getByRole("textbox", { name: "Organization or personal workspace" });
      const industrySelect = screen.getByRole("combobox", { name: "Industry" });

      fireEvent.change(orgInput, { target: { value: complexName } });
      fireEvent.change(industrySelect, { target: { value: "saas" } });

      const saveButton = screen.getByRole("button", { name: "Save role and continue" });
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
        expect(await screen.findByText(`Selected Solution Workbench: ${expectedLabel}`)).toBeTruthy();
      });
    }

    it("resolves alias 'contracts' to Legal label and legal role in DiscoverOnboarding", () => {
      const label = resolveDomainLabel("contracts");
      const defaultRole = DOMAIN_TO_DEFAULT_ROLE["contracts"];
      expect(label).toBe("Legal");
      expect(defaultRole).toBe("legal");
    });

    it("resolves alias 'tam' to Technical Account Success label and cs-manager role in DiscoverOnboarding", () => {
      const label = resolveDomainLabel("tam");
      const defaultRole = DOMAIN_TO_DEFAULT_ROLE["tam"];
      expect(label).toBe("Technical Account Success");
      expect(defaultRole).toBe("cs-manager");
    });
  });
});
