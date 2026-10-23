import { describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import type { WorkspaceIdentity } from "@/lib/server/workspace-identity";

const { identityRead } = vi.hoisted(() => ({ identityRead: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ cookie: "iw_session=fixture-session" }) }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identityRead }));
vi.mock("next/navigation", () => ({ redirect: (href: string) => { throw new Error(`NEXT_REDIRECT:${href}`); } }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}));

import AdminPage from "./page";
import { AdminDashboardView } from "@/app/(workspace)/admin/_components/admin-dashboard-view";

describe("administration landing identity", () => {
  it("uses the verified platform membership for identity display without requiring a second identity provider", async () => {
    const user: WorkspaceIdentity = {
      userId: randomUUID(), name: "Verified actor", email: null, tenantId: randomUUID(), tenantName: "Verified organization",
      membershipRole: "owner", roles: ["owner"], accessibleDomains: [], workProfile: null,
      needsWorkspace: false, needsTenantSelection: false, needsWorkProfile: true, availableWorkRoles: [],
    };
    identityRead.mockResolvedValueOnce({ status: 200, user });
    const page = await AdminPage();
    expect(page.type).toBe(AdminDashboardView);
    expect(page.props.identity).toEqual({ name: user.name, email: user.email, tenantName: user.tenantName, membershipRole: user.membershipRole });
  });
});
