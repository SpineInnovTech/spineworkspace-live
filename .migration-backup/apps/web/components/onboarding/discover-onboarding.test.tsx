// @vitest-environment jsdom
import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscoverOnboarding } from "./discover-onboarding";
const search = vi.hoisted(() => ({ current: new URLSearchParams() }));
const navigation = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  useSearchParams: () => search.current,
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.useRealTimers();
  search.current = new URLSearchParams();
});
const sales = { role: "sales-rep", projectionId: "sales" };
const choices = {
  availableWorkRoles: ["sales-rep", "cs-manager", "founder"],
  workProfile: null,
  tenantName: "Northstar",
};
const ready = (domain = "sales") =>
  Response.json({ state: { profileReady: true, profile: { department: domain } } });
function fixture(existing: unknown = null) {
  const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
    url.endsWith("/state")
      ? ready()
      : init?.method === "POST"
        ? Response.json({ workProfile: sales })
        : Response.json({ ...choices, workProfile: existing })
  );
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
describe("automatic workbench entry", () => {
  it("opens guided setup for a new account while preserving its selected work view", async () => {
    fixture();
    const next = "/workspace/work/sales/pipeline?owner=me#today";
    render(<DiscoverOnboarding entryDomain="sales" nextPath={next} startSetup />);
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith(`/workspace/setup?${new URLSearchParams({ next })}`));
  });
  it.each([
    ["sales-rep", "sales"], ["revops", "revops"], ["marketing", "marketing"],
    ["content", "content"], ["service", "service"], ["support", "support"],
    ["engineering", "productengineering"], ["finance", "finance"],
    ["hr", "humanresources"], ["legal", "legal"], ["founder", "founderops"],
    ["ops", "ops"], ["operations", "operations"], ["product", "product"],
  ])("automatically enters authorized %s without another role or domain question", async (role, domain) => {
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => url.endsWith("/state") ? ready(domain) : init?.method === "POST" ? Response.json({ workProfile: { role, projectionId: domain } }) : Response.json({ availableWorkRoles: [role], workProfile: null }));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain={domain} />);
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith(`/workspace/work/${domain}/dashboard`));
    const posts = fetcher.mock.calls.filter(call => call[1]?.method === "POST");
    expect(posts).toHaveLength(1);
    expect(JSON.parse(posts[0][1]!.body as string)).toEqual({ role, entryDomain: domain });
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Where would you like to work?" })).toBeNull();
  });
  it("asks which Account Success responsibility applies, then opens that workbench", async () => {
    const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
      url.endsWith("/state")
        ? ready("technical-account-success")
        : init?.method === "POST"
          ? Response.json({
              workProfile: {
                role: "tam",
                projectionId: "technical-account-success",
                responsibility: "tam",
              },
            })
          : Response.json({ availableWorkRoles: ["cs-manager", "tam"], workProfile: null })
    );
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain="account-success" nextPath="/workspace/work/account-success/dashboard" startSetup />);
    expect(await screen.findByRole("heading", { name: "What are you responsible for?" })).toBeTruthy();
    expect(screen.getByText("What can I see?")).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(fetcher.mock.calls.some((call) => call[1]?.method === "POST")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "TAM" }));
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/technical-account-success/dashboard")
    );
    expect(navigation.replace.mock.calls.some((call) => String(call[0]).startsWith("/workspace/setup"))).toBe(false);
    expect(JSON.parse(fetcher.mock.calls.find((call) => call[1]?.method === "POST")![1]!.body as string)).toEqual({
      role: "tam",
      entryDomain: "technical-account-success",
      responsibility: "tam",
    });
  });

  it("returns an Account Success profile to the same workbench without asking again", async () => {
    const fetcher = vi.fn(async (url: string) =>
      url.endsWith("/state")
        ? ready("account-success")
        : Response.json({
            availableWorkRoles: ["cs-manager"],
            workProfile: { role: "cs-manager", projectionId: "account-success", responsibility: "csm" },
          })
    );
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain="account-success" />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/account-success/dashboard")
    );
    expect(screen.queryByRole("heading", { name: "What are you responsible for?" })).toBeNull();
    expect(fetcher.mock.calls.some((call) => call[1]?.method === "POST")).toBe(false);
  });

  it("asks once for a domain on generic first entry without silently choosing Account Success", async () => {
    const fetcher = fixture();
    render(<DiscoverOnboarding />);
    await screen.findByRole("heading", { name: "Where would you like to work?" });
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(fetcher.mock.calls.some((call) => call[1]?.method === "POST")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Sales" }));
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
    );
    const post = fetcher.mock.calls.find((call) => call[1]?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toEqual({
      role: "sales-rep",
      entryDomain: "sales",
    });
  });

  it("automatically uses the only authorized domain on generic first entry", async () => {
    const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
      url.endsWith("/state")
        ? ready()
        : init?.method === "POST"
          ? Response.json({ workProfile: sales })
          : Response.json({ availableWorkRoles: ["sales-rep", "sales-manager"], workProfile: null })
    );
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
    );
    expect(screen.queryByRole("heading", { name: "Where would you like to work?" })).toBeNull();
    expect(screen.queryByText("Example workspace")).toBeNull();
  });

  it("prepares a new workspace without questions, fake preferences, or a connection instruction page", async () => {
    const fetcher = fixture();
    render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/sales/pipeline" />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/pipeline")
    );
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    const post = fetcher.mock.calls.find((c) => c[1]?.method === "POST")!;
    expect(JSON.parse(post[1]!.body as string)).toEqual({
      role: "sales-rep",
      entryDomain: "sales",
    });
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(navigation.replace.mock.calls.some((c) => c[0].startsWith("/onboarding/"))).toBe(false);
  });
  it("repairs progress for a saved profile without rewriting it", async () => {
    const fetcher = fixture(sales);
    render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/sales/pipeline" />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/pipeline")
    );
    expect(fetcher.mock.calls.some((c) => c[1]?.method === "POST")).toBe(false);
  });
  it("uses the saved solution for generic entry instead of overwriting it with Account Success", async () => {
    const fetcher = fixture(sales);
    render(<DiscoverOnboarding nextPath="/workspace/my-work" />);
    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith("/workspace/my-work"));
    expect(fetcher.mock.calls.some((c) => c[1]?.method === "POST")).toBe(false);
    expect(screen.getByText("Sales")).toBeTruthy();
  });
  it("preserves existing context when changing solutions without changing the shared organization", async () => {
    const fetcher = fixture({
      role: "cs-manager",
      projectionId: "account-success",
      industry: "services",
      organization: "Northstar",
    });
    render(<DiscoverOnboarding entryDomain="sales" />);
    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    expect(
      JSON.parse(fetcher.mock.calls.find((c) => c[1]?.method === "POST")![1]!.body as string)
    ).toEqual({
      role: "sales-rep",
      entryDomain: "sales",
      industry: "services",
      organization: "Northstar",
    });
  });
  it("retries by reading durable state after an uncertain save, avoiding a repeated write", async () => {
    let saved = false;
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/state")) return ready();
      if (init?.method === "POST") {
        saved = true;
        throw new TypeError("lost response");
      }
      return Response.json({ ...choices, workProfile: saved ? sales : null });
    });
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain="sales" />);
    await screen.findByRole("alert");
    expect(navigation.replace).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
    );
    expect(fetcher.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(1);
  });
  it("does not duplicate the profile write under StrictMode", async () => {
    const fetcher = fixture();
    render(
      <StrictMode>
        <DiscoverOnboarding entryDomain="sales" />
      </StrictMode>
    );
    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    expect(fetcher.mock.calls.filter((c) => c[1]?.method === "POST")).toHaveLength(1);
  });
  it("offers retry after a stalled request instead of spinning indefinitely", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {}))
    );
    render(<DiscoverOnboarding entryDomain="sales" />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30000);
    });
    expect(screen.getByRole("alert").textContent).toContain("longer than expected");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });
  it("preserves an access denial after the settled attempt's timeout", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ ...choices, availableWorkRoles: [] }))
    );
    render(<DiscoverOnboarding entryDomain="sales" />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByRole("alert").textContent).toContain("doesn't have access");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30000);
    });
    expect(screen.getByRole("alert").textContent).toContain("doesn't have access");
  });
  it("ignores an obsolete response after the requested solution changes", async () => {
    let first!: (r: Response) => void;
    const fetcher = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            first = resolve;
          })
      )
      .mockResolvedValueOnce(Response.json({ ...choices, workProfile: sales }))
      .mockResolvedValueOnce(ready());
    vi.stubGlobal("fetch", fetcher);
    const view = render(<DiscoverOnboarding entryDomain="account-success" />);
    view.rerender(<DiscoverOnboarding entryDomain="sales" />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
    );
    await act(async () => {
      first(Response.json(choices));
    });
    expect(navigation.replace).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
