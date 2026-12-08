import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ApplicationRegistryPage from "@/app/(shell)/organization/application-registry/page";
import { ApplicationRegistry, type ApplicationRegistration } from "./application-registry";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ getSession }));

beforeEach(() => {
  vi.stubEnv("SPINE_DEV_VIEWER", "0");
  getSession.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

const session = { userId: "admin-test", tenantId: "org-test", workspaceId: "workspace-test" };

it.each([
  [null, "verify your session"],
  [{ ...session, profile: "member" }, "Organization owners and admins only"],
])("applies the server admin guard before rendering the registry", async (viewer, message) => {
  getSession.mockResolvedValue(viewer);
  const html = renderToStaticMarkup(await ApplicationRegistryPage());
  expect(html).toContain(message);
  expect(html).not.toContain("PLT-APP-001");
});

it("renders the required fields as unbound for an admin, without mock clients or a registration action", async () => {
  getSession.mockResolvedValue({ ...session, profile: "admin" });
  const html = renderToStaticMarkup(await ApplicationRegistryPage());
  expect(html).toContain('data-uxpilot-frame="PLT-APP-001"');
  expect(html).toContain("Application Details");
  for (const label of ["Host", "Version", "Session purpose", "Entitlement", "Lifecycle"]) {
    expect(html).toContain(`>${label}</dt>`);
  }
  expect(html).toContain("No authorized application registry");
  expect(html).toContain("Preview unavailable");
  expect(html).not.toContain("<table");
  expect(html).not.toContain('<ul aria-label="Eligible applications"');
  expect(html).toMatch(/<button[^>]*disabled[^>]*>Register Application<\/button>/);
  expect(html).toContain('href="/admin/entitlements"');
});

it("previews only registrations with an explicit grant and positive switcher eligibility", () => {
  const app: ApplicationRegistration = {
    id: "registered",
    name: "Eligible client",
    composition: null,
    environment: null,
    contractVersion: null,
    registration: "registered",
    repository: null,
    host: "client.test",
    version: "test-version",
    sessionPurpose: "test-purpose",
    entitlement: "granted",
    lifecycle: "runtime verified",
    lastSeenAt: null,
    switcherEligibility: "eligible",
  };
  const html = renderToStaticMarkup(
    <ApplicationRegistry
      registry={{
        state: "ready",
        applications: [
          app,
          { ...app, id: "pending", name: "Pending client", registration: "pending review" },
          { ...app, id: "denied", name: "Denied client", entitlement: "not granted" },
          { ...app, id: "unresolved", name: "Unresolved client", entitlement: "unresolved" },
          {
            ...app,
            id: "non-switchable",
            name: "Unconfirmed destination",
            switcherEligibility: "unresolved",
          },
        ],
      }}
    />
  );
  const preview = html.match(/<ul[^>]*aria-label="Eligible applications"[^>]*>.*?<\/ul>/)?.[0];
  expect(preview).toContain("Eligible client");
  expect(preview?.match(/<li\b/g)).toHaveLength(1);
  expect(preview).not.toContain("href=");
  expect(html).toContain("client.test");
  expect(html).toContain("test-version");
  expect(html).toContain("test-purpose");
  expect(html).toContain("runtime verified");
});
