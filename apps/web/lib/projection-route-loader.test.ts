import { describe, expect, it } from "vitest";

import { loadProjectionRoute } from "./projection-route-loader";
import {
  routeProjectionRequest,
  type AuthenticatedProjectionContext,
} from "../../../services/gateway/src/projections";

function authority(tenantId: string): AuthenticatedProjectionContext {
  return {
    tenantId,
    workspaceId: `workspace-${tenantId}`,
    principalId: `principal-${tenantId}`,
    hostname: "sales.spineworkspace.com",
    roleIds: ["sales"],
    departmentIds: ["sales"],
    industryId: null,
    policySnapshotId: `policy-${tenantId}`,
    permissions: ["common:read", "work:read", "context:read", "twin:ask"],
    entitlements: ["sales-workbench"],
    effectiveCapabilities: ["sales.*", "twin.ask"],
    fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 20,
      maxContextBytes: 131_072,
    },
    interaction: {
      materialSignal: false,
      pendingProposalId: null,
      canApprovePendingProposal: false,
    },
    executableBindings: [],
  };
}

function emptyDatabase() {
  return {
    prepare() {
      return {
        bind() {
          return {
            all: async () => ({ results: [] }),
            first: async () => null,
          };
        },
      };
    },
  };
}

const gatewayEnv = {
  DB: emptyDatabase(),
  CANONICAL_SPINE_DB: emptyDatabase(),
} as never;

describe("server projection route loader", () => {
  it("forwards only session headers and rejects a same-view compose payload from another authority", async () => {
    const profileAuthority = authority("tenant-a");
    const composeAuthority = authority("tenant-b");
    const requests: Array<{ url: string; headers: Headers }> = [];

    const result = await loadProjectionRoute({
      viewPath: "deals",
      requestHeaders: new Headers({
        authorization: "Bearer session-token",
        cookie: "session=trusted",
        host: "sales.spineworkspace.com",
        origin: "https://sales.spineworkspace.com",
        "x-correlation-id": "correlation-1",
        "x-forwarded-host": "sales.spineworkspace.com",
        "x-forwarded-proto": "https",
        "x-tenant-id": "tenant-attacker",
      }),
      fetcher: async (input, init) => {
        const url = String(input);
        const headers = new Headers(init?.headers);
        requests.push({ url, headers });
        const authenticated = url.includes("/compose/")
          ? composeAuthority
          : profileAuthority;
        return routeProjectionRequest(new Request(url, { headers }), gatewayEnv, authenticated);
      },
    });

    expect(result).toEqual({
      status: "forbidden",
      message: "The composed projection does not match the resolved server authority.",
    });
    expect(requests.map((request) => request.url)).toEqual([
      "https://sales.spineworkspace.com/api/v1/projections/profile?view=deals",
      "https://sales.spineworkspace.com/api/v1/projections/compose/sales?view=deals",
    ]);
    for (const request of requests) {
      expect(request.headers.get("authorization")).toBe("Bearer session-token");
      expect(request.headers.get("cookie")).toBe("session=trusted");
      expect(request.headers.get("origin")).toBe("https://sales.spineworkspace.com");
      expect(request.headers.get("x-correlation-id")).toBe("correlation-1");
      expect(request.headers.has("x-tenant-id")).toBe(false);
    }
  });
});
