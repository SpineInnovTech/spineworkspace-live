import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("../session", () => ({ getGatewaySessionCredential: vi.fn(async () => "customer-zero-local") }));

import { getActiveVersion, listVersions } from "./config";
import type { BoardActor } from "./types";

const actor: BoardActor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  role: "admin",
  profile: "admin",
  via: "session",
  permissions: ["board.read", "board.configure"],
  policyVersion: "fixture",
  traceId: "trace-mock-config",
};

const SCOPE = {
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  principalId: "principal-demo",
};

const VERSIONS_BODY = {
  format: "configuration-lifecycle.v1",
  scope: SCOPE,
  asOf: "2026-11-25T12:00:00.000Z",
  data: {
    versions: [
      {
        id: "cfg_b0000000-0000-4000-8000-000000000002",
        tenantId: SCOPE.tenantId,
        workspaceId: SCOPE.workspaceId,
        version: 2,
        status: "draft",
        payload: { workspace: { name: "Draft workspace label (mock)" } },
        payloadHash: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        validation: null,
        observation: null,
        createdBy: SCOPE.principalId,
        createdAt: "2026-11-25T11:00:00.000Z",
        validatedAt: null,
        activatedAt: null,
        supersededAt: null,
        rollbackOf: null,
      },
      {
        id: "cfg_a0000000-0000-4000-8000-000000000001",
        tenantId: SCOPE.tenantId,
        workspaceId: SCOPE.workspaceId,
        version: 1,
        status: "observed",
        payload: { workspace: { name: "Customer Zero console (mock)" } },
        payloadHash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        validation: {
          valid: true,
          issues: [],
          validatedAt: "2026-11-20T10:00:00.000Z",
          validatedBy: SCOPE.principalId,
        },
        observation: {
          state: "verified",
          detail: "Workspace name matches tenants metadata (mock readback).",
          observedAt: "2026-11-24T10:00:00.000Z",
          source: "tenants.workspace",
        },
        createdBy: SCOPE.principalId,
        createdAt: "2026-11-18T10:00:00.000Z",
        validatedAt: "2026-11-19T10:00:00.000Z",
        activatedAt: "2026-11-20T10:00:00.000Z",
        supersededAt: null,
        rollbackOf: null,
      },
    ],
    activeVersionId: "cfg_a0000000-0000-4000-8000-000000000001",
    truncated: false,
  },
};

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Configuration Board ↔ mock configuration-lifecycle chain", () => {
  it("listVersions and getActiveVersion parse gateway owner envelopes", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json(VERSIONS_BODY))
      .mockResolvedValueOnce(
        Response.json({
          ...VERSIONS_BODY,
          data: { version: VERSIONS_BODY.data.versions[1] },
        })
      );
    vi.stubGlobal("fetch", fetcher);

    const request = new Request("https://console.fixture/configuration", {
      headers: { cookie: "iw_onboarding=fixture" },
    });
    const versions = await listVersions(actor, request);
    expect(versions).toHaveLength(2);
    expect(versions[1]?.status).toBe("observed");

    const active = await getActiveVersion(actor, request);
    expect(active?.id).toBe(VERSIONS_BODY.data.activeVersionId);
    expect(fetcher.mock.calls[0]?.[0]).toContain("/api/v1/configuration-lifecycle/versions");
  });
});