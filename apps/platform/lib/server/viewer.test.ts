import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("./session", () => ({ getSession }));

import { isConsoleViewer, requireConsoleAdmin } from "./viewer";

const session = {
  userId: "person-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SPINE_PLATFORM_OWNER_TENANTS", "owner-tenant");
});

describe("requireConsoleAdmin", () => {
  it("returns the viewer for an admin", async () => {
    getSession.mockResolvedValue({ ...session, profile: "admin" });
    const access = await requireConsoleAdmin();
    expect(isConsoleViewer(access)).toBe(true);
    if (isConsoleViewer(access)) {
      expect(access).toMatchObject({ userId: "person-a", profile: "admin" });
    }
  });

  it("renders the locked state for a member instead of data", async () => {
    getSession.mockResolvedValue({ ...session, profile: "member" });
    const access = await requireConsoleAdmin();
    expect(isConsoleViewer(access)).toBe(false);
    const html = renderToStaticMarkup(access as ReactElement);
    expect(html).toContain("Organization owners and admins only");
    expect(html).toContain("Ask an owner or admin of tenant-a for access.");
    expect(html.match(/Organization owners and admins only/g)).toHaveLength(1);
    expect(html).toContain('href="/"');
  });

  it("offers sign-in, not the admin lock, when there is no verified session", async () => {
    getSession.mockResolvedValue(null);
    const access = await requireConsoleAdmin();
    expect(isConsoleViewer(access)).toBe(false);
    const html = renderToStaticMarkup(access as ReactElement);
    expect(html).toContain("We couldn’t verify your session");
    expect(html).not.toContain("Organization owners and admins only");
  });
});
