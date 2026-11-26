import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, readApprovalQueue } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  readApprovalQueue: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor }));
vi.mock("@/lib/server/console/approvals", () => ({ readApprovalQueue }));
import { GET } from "./route";

const actor = {
  tenantId: "tenant-queue",
  workspaceId: "workspace-queue",
  userId: "reviewer",
  profile: "admin",
  via: "session",
};
const headers = { [BOARD_SCOPE_HEADER]: boardScopeKey(actor as never) };

beforeEach(() => {
  vi.clearAllMocks();
  resolveActor.mockResolvedValue(actor);
  readApprovalQueue.mockResolvedValue({
    state: "ready",
    truncated: false,
    approvals: [
      {
        kind: "workspace",
        planId: "xpl_fixture_0",
        capabilityId: "crm.account.update",
        risk: "high",
        issuedAt: "2026-11-09T10:00:00Z",
        expiresAt: "2099-01-01T00:00:00Z",
      },
    ],
  });
});

it("returns ready queue for admin session", async () => {
  const response = await GET(new Request("https://platform.fixture/api/v1/govern/approvals", { headers }));
  const body = await response.json();
  expect(readApprovalQueue).toHaveBeenCalledOnce();
  expect(response.status).toBe(200);
  expect(body).toMatchObject({ state: "ready", approvals: [{ planId: "xpl_fixture_0" }] });
});

it("rejects query string", async () => {
  const response = await GET(
    new Request("https://platform.fixture/api/v1/govern/approvals?x=1", { headers })
  );
  expect(response.status).toBe(400);
});