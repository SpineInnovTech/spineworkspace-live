import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function fetchRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "customer-zero-local"),
}));

import { readApprovalQueue } from "./approvals";
import { readApprovalReview } from "./approval-review";

/** Shapes emitted by `.cursor/mock-platform-console.mjs` (fixture-labeled, not production). */
const MOCK_QUEUE_BODY = {
  scope: { tenantId: "tenant-demo", workspaceId: "workspace-tenant-demo" },
  approvals: [
    {
      kind: "workspace",
      planId: "xpl_mock_console_1",
      capabilityId: "crm.account.update",
      risk: "high",
      issuedAt: "2026-11-20T12:00:00.000Z",
      expiresAt: "2099-01-01T00:00:00.000Z",
    },
    {
      kind: "workspace",
      planId: "xpl_mock_console_2",
      capabilityId: "email.send",
      risk: "medium",
      issuedAt: "2026-11-21T08:30:00.000Z",
      expiresAt: "2099-01-01T00:00:00.000Z",
    },
  ],
  truncated: false,
  fixture: true,
};

const MOCK_REVIEW_BODY = {
  mode: "review_only",
  scope: { tenantId: "tenant-demo", workspaceId: "workspace-tenant-demo" },
  review: {
    planId: "xpl_mock_console_1",
    planHash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    capabilityId: "crm.account.update",
    toolCapabilityId: "hubspot.crm.account.update",
    risk: "high",
    reversibility: "compensatable",
    createdAt: "2026-11-20T12:00:00.000Z",
    effects: [
      {
        operation: "update",
        targetType: "account",
        targetId: "acct_mock_1001",
        description: "Update account segment from mock queue fixture (labeled sample).",
      },
    ],
  },
  fixture: true,
};

const viewer = {
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin" as const,
  via: "session" as const,
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Console Govern BFF ↔ mock gateway fixture chain (L)", () => {
  it("readApprovalQueue accepts mock gateway queue envelope", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe("http://127.0.0.1:8786/api/v1/govern/approvals");
      return Response.json(MOCK_QUEUE_BODY);
    });

    const result = await readApprovalQueue(viewer);
    expect(result).toMatchObject({
      state: "ready",
      truncated: false,
      approvals: [
        { kind: "workspace", planId: "xpl_mock_console_1", capabilityId: "crm.account.update" },
        { kind: "workspace", planId: "xpl_mock_console_2", capabilityId: "email.send" },
      ],
    });
  });

  it("readApprovalReview accepts mock gateway review_only envelope", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe(
        "http://127.0.0.1:8786/api/v1/govern/approvals/xpl_mock_console_1"
      );
      return Response.json(MOCK_REVIEW_BODY);
    });

    const result = await readApprovalReview(viewer, "xpl_mock_console_1");
    expect(result.state).toBe("ready");
    if (result.state !== "ready") return;
    expect(result.review).toMatchObject({
      planId: "xpl_mock_console_1",
      capabilityId: "crm.account.update",
      toolCapabilityId: "hubspot.crm.account.update",
      risk: "high",
      reversibility: "compensatable",
    });
    expect(result.review.effects).toHaveLength(1);
  });
});