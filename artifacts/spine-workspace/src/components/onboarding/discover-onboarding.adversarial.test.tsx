// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DiscoverOnboarding } from "./discover-onboarding";
const navigation = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  useSearchParams: () => new URLSearchParams(),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
const sales = { role: "sales-rep", projectionId: "sales" };
const choices = { availableWorkRoles: ["sales-rep"], workProfile: null };
it.each(["founderops", "unknown-domain"])(
  "never falls back to another permitted role for denied %s",
  async (domain) => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json(choices));
    vi.stubGlobal("fetch", fetcher);
    render(<DiscoverOnboarding entryDomain={domain} />);
    await screen.findByRole("alert");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(navigation.replace).not.toHaveBeenCalled();
  }
);
it.each([401, 403, 503])("does not save or enter after identity returns %s", async (status) => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ error: "failed" }, { status }));
  vi.stubGlobal("fetch", fetcher);
  render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/sales/pipeline" />);
  if (status === 401)
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith(
        "/login?next=%2Fworkspace%2Fwork%2Fsales%2Fpipeline&entry_domain=sales"
      )
    );
  else {
    await screen.findByRole("alert");
    expect(navigation.replace).not.toHaveBeenCalled();
  }
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it.each([
  Response.json({ error: "denied" }, { status: 403 }),
  Response.json({ workProfile: { role: "founder", projectionId: "founderops" } }),
  new Response("broken"),
])("requires a valid profile save/readback", async (response) => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(choices))
    .mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetcher);
  render(<DiscoverOnboarding entryDomain="sales" />);
  await screen.findByRole("alert");
  expect(navigation.replace).not.toHaveBeenCalled();
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it.each([{ profileReady: false }, { profileReady: true, profile: { department: "founderops" } }])(
  "does not navigate on missing or foreign verified progress",
  async (state) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ ...choices, workProfile: sales }))
        .mockResolvedValueOnce(Response.json({ state }))
    );
    render(<DiscoverOnboarding entryDomain="sales" />);
    await screen.findByRole("alert");
    expect(navigation.replace).not.toHaveBeenCalled();
  }
);
it.each(["https://evil.test", "//evil.test"])(
  "bounds an incompatible destination %s",
  async (next) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ ...choices, workProfile: sales }))
        .mockResolvedValueOnce(
          Response.json({ state: { profileReady: true, profile: { department: "sales" } } })
        )
    );
    render(<DiscoverOnboarding entryDomain="sales" nextPath={next} />);
    await waitFor(() =>
      expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
    );
  }
);
it("denies an unauthorized requested work domain instead of silently replacing it with an entry hint", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ...choices, workProfile: sales })));
  render(<DiscoverOnboarding entryDomain="sales" nextPath="/workspace/work/founderops/company-overview" />);
  await screen.findByRole("alert");
  expect(navigation.replace).not.toHaveBeenCalled();
});
it("ignores a forged destination in profile-save output", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json(choices))
      .mockResolvedValueOnce(Response.json({ workProfile: sales, next: "https://evil.test" }))
      .mockResolvedValueOnce(
        Response.json({ state: { profileReady: true, profile: { department: "sales" } } })
      )
  );
  render(<DiscoverOnboarding entryDomain="sales" />);
  await waitFor(() =>
    expect(navigation.replace).toHaveBeenCalledWith("/workspace/work/sales/dashboard")
  );
});
