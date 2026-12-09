import { renderToStaticMarkup } from "react-dom/server";
import {
  governanceConsoleCounts,
  type GovernanceConsoleEvidence,
  type GovernanceConsoleRow,
} from "@spineworkspace/contracts";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import EvidencePage from "@/app/(shell)/govern/evidence/page";

const { getSession, getGatewaySessionCredential } = vi.hoisted(() => ({
  getSession: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ getSession, getGatewaySessionCredential }));

const fetchMock = vi.fn<typeof fetch>();
const scope = { tenantId: "org-test", workspaceId: "workspace-test", principalId: "admin-test" };
const session = {
  tenantId: scope.tenantId,
  workspaceId: scope.workspaceId,
  userId: scope.principalId,
};
const requestedAt = "2026-12-07T12:00:00Z";
const receiptAt = "2026-12-07T12:01:00Z";

function execution(kind: "verified" | "partial" | "missing"): GovernanceConsoleRow {
  const planId = `xpl_${kind}`;
  return {
    planId,
    capabilityId: "test.capability",
    risk: "low",
    requestedAt,
    correlationId: `corr_${kind}`,
    policyDecision: "allowed",
    policySnapshotId: "test-policy-snapshot",
    outcome: {
      scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId },
      execution_plan_id: planId,
      governance_decision_id: `decision_${kind}`,
      plan_hash: "a".repeat(64),
      decision: null,
      history: [],
      complete: kind === "verified",
      execution: {
        id: `exec_${kind}`,
        claimed_at: requestedAt,
        receipt:
          kind === "missing"
            ? null
            : {
                id: `receipt_${kind}`,
                reconciled_at: receiptAt,
                expected_effect_count: 2,
                matched_effect_count: kind === "verified" ? 2 : 1,
                independent_readback_count: kind === "verified" ? 2 : 1,
                verified: kind === "verified",
                state: kind === "verified" ? "reconciled" : "partially_reconciled",
              },
      },
    },
  };
}

function evidence(rows: GovernanceConsoleRow[]): GovernanceConsoleEvidence {
  return {
    version: "governance-console.v1",
    scope,
    view: "executions",
    asOf: receiptAt,
    rows,
    truncated: false,
    counts: governanceConsoleCounts(rows),
  };
}

beforeEach(() => {
  vi.stubEnv("SPINE_DEV_VIEWER", "0");
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test");
  vi.stubEnv("GATEWAY_URL", "");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  getSession.mockReset().mockResolvedValue({ ...session, profile: "admin" });
  getGatewaySessionCredential.mockReset().mockResolvedValue("test-credential");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([
  [null, "verify your session"],
  [{ ...session, profile: "member" }, "Organization owners and admins only"],
])("blocks evidence reads when the server admin guard fails", async (viewer, message) => {
  getSession.mockResolvedValue(viewer);
  const html = renderToStaticMarkup(await EvidencePage());
  expect(html).toContain(message);
  expect(html).not.toContain("PLT-EVD-001");
  expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("uses the authorized executions read, does not turn partial or missing receipts into proof, and cannot export", async () => {
  fetchMock.mockResolvedValue(
    Response.json(evidence([execution("verified"), execution("partial"), execution("missing")]))
  );
  const html = renderToStaticMarkup(await EvidencePage());
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
    "https://gateway.test/api/v1/governance-console/executions",
    expect.objectContaining({
      cache: "no-store",
      headers: {
        authorization: "Bearer test-credential",
        "x-tenant-id": scope.tenantId,
        "x-expected-workspace-id": scope.workspaceId,
      },
    })
  );
  expect(html).toContain('data-uxpilot-frame="PLT-EVD-001"');
  expect(html).toContain("Compliance &amp; Evidence Centre");
  expect(html).toContain("Compliance index not connected");
  expect(html).toMatch(/receipt_verified.*?>Independently verified</);
  expect(html).toMatch(/receipt_partial.*?>Not independently verified</);
  expect(html).not.toContain("corr_missing");
  expect(html).toContain('href="/govern/approvals/xpl_verified"');
  expect(html).toContain('href="/govern/audit"');
  expect(html).toContain('href="/govern/policies"');
  expect(html).not.toContain('href="/govern/observability"');
  for (const label of ["Export Evidence Bundle", "Export JSON", "Export CSV"]) {
    expect(html).toMatch(new RegExp(`<button[^>]*disabled[^>]*>${label}</button>`));
  }
});

it("renders a scoped empty receipt read differently from a denied read", async () => {
  fetchMock
    .mockResolvedValueOnce(Response.json(evidence([])))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect(renderToStaticMarkup(await EvidencePage())).toContain("No receipts were returned");
  const denied = renderToStaticMarkup(await EvidencePage());
  expect(denied).toContain("not authorized to read execution receipts");
  expect(denied).not.toContain("No receipts were returned");
});

it("does not display receipt data if the owner response scope does not match", async () => {
  fetchMock.mockResolvedValue(
    Response.json({
      ...evidence([execution("verified")]),
      scope: { ...scope, workspaceId: "other-workspace" },
    })
  );
  const html = renderToStaticMarkup(await EvidencePage());
  expect(html).toContain("could not return valid receipts");
  expect(html).not.toContain("receipt_verified");
});

it("labels an owner-truncated read as incomplete, not a full compliance history", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ ...evidence([execution("verified")]), truncated: true })
  );
  const html = renderToStaticMarkup(await EvidencePage());
  expect(html).toContain("Older records are not included.");
  expect(html).toContain("receipt_verified");
});
