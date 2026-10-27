// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoverOnboarding } from "./discover-onboarding";

const searchParamsMock = vi.hoisted(() => ({ current: new URLSearchParams() }));
const navigation = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  useSearchParams: () => searchParamsMock.current,
}));

afterEach(() => {
  cleanup();
  searchParamsMock.current = new URLSearchParams();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const choices = { availableWorkRoles: ["sales-rep", "cs-manager", "founder", "personal", "revops", "engineering"], workProfile: null };

function fillContext() {
  fireEvent.change(screen.getByRole("combobox", { name: "Industry" }), { target: { value: "saas" } });
}

describe("domain-driven onboarding without role picker (R4)", () => {
  it("auto-derives default domain (account-success) and renders Selected Solution Workbench pill with zero role radio buttons", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding />);

    // Renders the solution workbench pill
    expect(await screen.findByText("Account Success workbench")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Set up your workspace" })).toBeTruthy();

    // Verifies manual role selection grid is completely removed
    expect(screen.queryByRole("heading", { name: "Choose your work role" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Customer Success" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Sales Representative" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Founder / Executive" })).toBeNull();

    // Verifies Organization input and raw workspace display are removed
    expect(screen.queryByLabelText(/Organization or personal workspace/i)).toBeNull();
    expect(screen.queryByText(/Current workspace:/i)).toBeNull();
  });

  it("auto-derives domain from entryDomain prop and maps to default role on submit", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({
        tenantId: "dynamic-tenant",
        workProfile: { role: "sales-rep", projectionId: "sales", industry: "saas" },
        next: "/workspace/work/sales/dashboard",
      }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding entryDomain="sales" />);

    expect(await screen.findByText("Sales workbench")).toBeTruthy();

    const saveButton = screen.getByRole("button", { name: "Continue to connections" });
    expect((saveButton as HTMLButtonElement).disabled).toBe(true);

    fillContext();
    expect((saveButton as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
    });

    expect(fetcher.mock.calls[1][0]).toBe("/api/onboarding/start-workspace");
    const body = JSON.parse(fetcher.mock.calls[1][1].body);
    expect(body).toEqual({
      role: "sales-rep",
      industry: "saas",
      entryDomain: "sales",
    });

    // Host setup has its own continuation; profile save does not imply discovery.
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(navigation.refresh).toHaveBeenCalled();
  });

  it("auto-derives domain from nextPath URL and maps to canonical domain", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({
        tenantId: "dynamic-tenant",
        workProfile: { role: "revops", projectionId: "revops", industry: "saas" },
        next: "/workspace/work/revops/dashboard",
      }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding nextPath="/workspace/work/revops/dashboard" />);

    expect(await screen.findByText("RevOps workbench")).toBeTruthy();

    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/revops/dashboard");
    });

    expect(fetcher.mock.calls[1][0]).toBe("/api/onboarding/start-workspace");
    const body = JSON.parse(fetcher.mock.calls[1][1].body);
    expect(body).toEqual({
      role: "revops",
      industry: "saas",
      entryDomain: "revops",
    });
  });

  it("lets an authorized user preserve safe nextPath when provided", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({
        tenantId: "dynamic-tenant",
        workProfile: { role: "sales-rep", projectionId: "sales", industry: "saas" },
        next: "/workspace/work/sales/dashboard",
      }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding nextPath="/workspace/settings" entryDomain="sales" />);
    await screen.findByText("Sales workbench");

    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/settings");
    });
  });

  it("keeps a save failure on the onboarding form and displays alert without navigating", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ error: "work_profile_not_saved" }, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding entryDomain="sales" />);
    await screen.findByText("Sales workbench");

    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

    await screen.findByRole("alert");
    expect(navigation.replace).not.toHaveBeenCalled();
    expect((screen.getByRole("combobox", { name: "Industry" }) as HTMLSelectElement).value).toBe("saas");
    expect(screen.queryByRole("button", { name: "Retry role options" })).toBeNull();

    fetcher.mockResolvedValueOnce(Response.json({
      workProfile: { role: "sales-rep", projectionId: "sales", industry: "saas" },
      next: "/workspace/work/sales/dashboard",
    })).mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));
    await waitFor(() => { expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/sales/dashboard"); });
    expect(fetcher.mock.calls[2][1].method).toBe("POST");
    expect(JSON.parse(fetcher.mock.calls[2][1].body).industry).toBe("saas");
  });

  it("renders operating model selector for owner and persists selected category", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json({
        availableWorkRoles: ["founder", "cs-manager"],
        workProfile: null,
        membershipRole: "owner",
      }))
      .mockResolvedValueOnce(Response.json({
        workProfile: { role: "founder", projectionId: "founderops" },
        next: "/workspace/work/founderops/dashboard",
      }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding entryDomain="founderops" />);
    await screen.findByText("Founder Ops workbench");

    // Operating model selector is visible for owner
    expect(screen.getByText("Organization operating model")).toBeTruthy();
    const servicesRadio = screen.getByRole("radio", { name: /Services Organization/i });
    fireEvent.click(servicesRadio);

    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/founderops/dashboard");
    });

    expect(fetcher.mock.calls[1][0]).toBe("/api/onboarding/start-workspace");
    const sentBody = JSON.parse(fetcher.mock.calls[1][1].body);
    expect(sentBody.operatingProfile).toEqual({ offeringCategory: "services" });
    expect(sentBody.role).toBe("founder");
    expect(sentBody.entryDomain).toBe("founderops");
  });

  it("renders read-only operating model summary for non-owner members", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({
      availableWorkRoles: ["sales-rep"],
      workProfile: null,
      membershipRole: "member",
      operatingProfile: { primary_category: "services" },
    }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding entryDomain="sales" />);
    await screen.findByText("Sales workbench");

    // Read-only operating model summary displayed
    expect(screen.getByText("Organization operating model:")).toBeTruthy();
    expect(screen.getByText("Services Organization")).toBeTruthy();
    // Operating model selector is NOT rendered
    expect(screen.queryByRole("radio", { name: /Product Organization/i })).toBeNull();
  });

  it("resolves ?solution=product-engineering and ?solution=account-success from search params", async () => {
    searchParamsMock.current = new URLSearchParams("solution=product-engineering");
    const fetcher = vi.fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({
        tenantId: "dynamic-tenant",
        workProfile: { role: "engineering", projectionId: "productengineering", industry: "saas" },
        next: "/workspace/work/productengineering/dashboard",
      }))
      .mockResolvedValueOnce(Response.json({ hosts: [], externalAccounts: [] }));
    vi.stubGlobal("fetch", fetcher);

    render(<DiscoverOnboarding />);
    expect(await screen.findByText("Product Engineering workbench")).toBeTruthy();

    fillContext();
    fireEvent.click(screen.getByRole("button", { name: "Continue to connections" }));

    await waitFor(() => {
      expect(navigation.replace).toHaveBeenCalled();
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").pathname).toBe("/onboarding/connect");
      expect(new URL(navigation.replace.mock.calls.at(-1)![0], "https://app.test").searchParams.get("next")).toBe("/workspace/work/productengineering/dashboard");
    });

    const body = JSON.parse(fetcher.mock.calls[1][1].body);
    expect(body).toEqual({
      role: "engineering",
      industry: "saas",
      entryDomain: "productengineering",
    });

    cleanup();
    searchParamsMock.current = new URLSearchParams("solution=account-success");
    const fetcher2 = vi.fn().mockResolvedValueOnce(Response.json(choices));
    vi.stubGlobal("fetch", fetcher2);

    render(<DiscoverOnboarding />);
    expect(await screen.findByText("Account Success workbench")).toBeTruthy();
  });
  it("does not substitute Account Success when the selected domain is unavailable", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ availableWorkRoles: ["cs-manager"], workProfile: null }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain="content" />);
    expect(await screen.findByText(/does not have access to this workbench/)).toBeTruthy();
    const recovery = new URL(screen.getByRole("link", { name: "Sign in", exact: true }).getAttribute("href")!, "https://app.test");
    expect(recovery.searchParams.get("entry_domain")).toBe("content");
    expect(recovery.searchParams.get("next")).toBe("/workspace/work/content/dashboard");
    expect(screen.queryByRole("button", { name: /Continue to connections/ })).toBeNull();
    expect(fetcher.mock.calls.every((call) => call.length === 1 || !call[1]?.method)).toBe(true);
  });

});
