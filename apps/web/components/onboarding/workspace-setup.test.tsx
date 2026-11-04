// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  estate: { bindings: [] as Array<{ status: string }> },
  error: null as Error | null,
  refetch: vi.fn(),
}));
vi.mock("@/lib/platform/connected-ecosystem-client", () => ({
  useConnectedEcosystem: () => ({
    data: { estate: mocks.estate },
    loading: false,
    error: mocks.error,
    refetch: mocks.refetch,
  }),
}));
vi.mock("./workspace-initial-data", () => ({
  WorkspaceInitialData: ({ nextPath }: { nextPath: string }) => (
    <section aria-label="Data check" data-next={nextPath}>
      Actual data is checked separately
    </section>
  ),
}));
vi.mock("./discover-onboarding", () => ({ resolveDomainLabel: () => "Account Success" }));
vi.mock("@/components/platform/connect-host-drawer", () => ({
  ConnectHostDrawer: ({
    open,
    onOpenChange,
  }: {
    open: boolean;
    onOpenChange: (value: boolean) => void;
  }) =>
    open ? (
      <div role="dialog">
        <button onClick={() => onOpenChange(false)}>Close connection instructions</button>
      </div>
    ) : null,
  HostLogo: () => null,
}));
import { WorkspaceSetup } from "./workspace-setup";
const profile = {
  role: "cs-manager" as const,
  projectionId: "account-success",
  organization: "Northstar",
  industry: "Software",
};
const props = {
  workProfile: profile,
  scope: "tenant:user:account-success",
  tenantName: "Northstar",
  canManageProfile: true,
  nextPath: "/workspace/work/account-success/dashboard?account=one",
};
const savedProfile = {
  profile_id: "profile-one",
  primary_category: "product",
  industry: "Software",
};
let saved: unknown;
let saveStatus: number;
let failReadback: boolean;
const fetcher = vi.fn();
beforeEach(() => {
  window.history.replaceState(null, "", "/");
  saved = null;
  saveStatus = 200;
  failReadback = false;
  mocks.estate = { bindings: [] };
  mocks.error = null;
  fetcher.mockImplementation(async (url: string, init?: RequestInit) => {
    if (init?.method === "POST") {
      if (saveStatus !== 200) return Response.json({}, { status: saveStatus });
      saved = failReadback ? null : savedProfile;
      return Response.json({ workProfile: profile });
    }
    return Response.json({ profile: saved });
  });
  vi.stubGlobal("fetch", fetcher);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("requires an explicit business model and confirms saved context before showing success", async () => {
  render(<WorkspaceSetup {...props} />);
  const model = await screen.findByRole("radio", { name: "Product or software" });
  expect(
    (screen.getByRole("button", { name: "Save business profile" }) as HTMLButtonElement).disabled
  ).toBe(true);
  fireEvent.click(model);
  fireEvent.click(screen.getByRole("button", { name: "Save business profile" }));
  await screen.findByText("Business profile saved and checked. Next, connect a source.");
  expect(screen.getByText("Step 1 · Saved")).toBeTruthy();
  const write = fetcher.mock.calls.find(([, init]) => init?.method === "POST")!;
  expect(JSON.parse(write[1].body)).toEqual({
    role: "cs-manager",
    entryDomain: "account-success",
    organization: "Northstar",
    industry: "Software",
    operatingProfile: {
      primary_category: "product",
      active_categories: ["product"],
      industry: "Software",
    },
  });
  expect(screen.getByRole("link", { name: /Explore the workbench/ }).getAttribute("href")).toBe(
    props.nextPath
  );
});
it.each([403, 503])(
  "preserves answers after profile save HTTP %s and never claims completion",
  async (code) => {
    saveStatus = code;
    render(<WorkspaceSetup {...props} />);
    fireEvent.click(await screen.findByRole("radio", { name: "Product or software" }));
    fireEvent.click(screen.getByRole("button", { name: "Save business profile" }));
    await screen.findByText(code === 403 ? /Your session cannot save/ : /couldn't confirm/);
    expect((screen.getByLabelText("Organization name") as HTMLInputElement).value).toBe(
      "Northstar"
    );
    expect(screen.getByText("Step 1 · Not set up")).toBeTruthy();
    expect(screen.queryByText(/profile saved and checked/)).toBeNull();
  }
);
it("does not accept a successful write without durable profile readback", async () => {
  failReadback = true;
  render(<WorkspaceSetup {...props} />);
  fireEvent.click(await screen.findByRole("radio", { name: "Product or software" }));
  fireEvent.click(screen.getByRole("button", { name: "Save business profile" }));
  await screen.findByText(/couldn't confirm/);
  expect(screen.getByText("Step 1 · Not set up")).toBeTruthy();
});
it("resumes saved progress from the server without a new write or local completion flag", async () => {
  saved = savedProfile;
  render(<WorkspaceSetup {...props} />);
  await screen.findByText("Step 1 · Saved");
  expect(
    (screen.getByRole("radio", { name: "Product or software" }) as HTMLInputElement).checked
  ).toBe(true);
  expect(fetcher.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
});
it("keeps shared profile editing with owners while members can reach connections", async () => {
  render(<WorkspaceSetup {...props} canManageProfile={false} />);
  await screen.findByText(/Ask your organization owner/);
  expect(screen.queryByRole("button", { name: "Save business profile" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Connect a source" }));
  fireEvent.click(screen.getByRole("button", { name: "Connect a host" }));
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close connection instructions" }));
  expect(mocks.refetch).toHaveBeenCalledOnce();
});
it("a verified host never claims records arrived or skips the data check", async () => {
  mocks.estate = { bindings: [{ status: "verified" }] };
  render(<WorkspaceSetup {...props} />);
  await screen.findByText("Step 1 · Not set up");
  expect(screen.getByText(/A connection is verified/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "First data" }));
  expect(screen.getByRole("region", { name: "Data check" }).getAttribute("data-next")).toBe(
    props.nextPath
  );
  expect(screen.queryByText(/Setup complete/)).toBeNull();
});
it("does not trust stale connection evidence during an outage and offers a real retry", async () => {
  mocks.estate = { bindings: [{ status: "verified" }] };
  mocks.error = new Error("offline");
  render(<WorkspaceSetup {...props} />);
  await screen.findByText("Step 1 · Not set up");
  expect(screen.getByText(/Connection status is unavailable/)).toBeTruthy();
  expect(screen.queryByText(/A connection is verified/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Connect a source" }));
  fireEvent.click(screen.getByRole("button", { name: "Check connection" }));
  expect(mocks.refetch).toHaveBeenCalledOnce();
});
it("never pre-fills the organization with the sign-in address", async () => {
  render(
    <WorkspaceSetup
      {...props}
      tenantName="person@example.com"
      workProfile={{ role: "cs-manager", projectionId: "account-success" }}
    />
  );
  await screen.findByText("Step 1 · Not set up");
  expect((screen.getByLabelText("Organization name") as HTMLInputElement).value).toBe("");
});
it("distinguishes malformed profile responses from an unconfigured business", async () => {
  saved = { primary_category: "product" };
  render(<WorkspaceSetup {...props} />);
  await screen.findByRole("alert");
  expect(screen.queryByText("Step 1 · Not set up")).toBeNull();
  saved = savedProfile;
  fireEvent.click(screen.getByRole("button", { name: "Retry profile check" }));
  await waitFor(() => expect(screen.getByText("Step 1 · Saved")).toBeTruthy());
});
