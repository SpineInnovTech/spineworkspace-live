import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import net from "node:net";
import tls from "node:tls";
import http from "node:http";
import https from "node:https";
import {
  routeProjectionRequest,
  type AuthenticatedProjectionContext,
} from "../../../../services/gateway/src/projections";
import type { Env } from "../../../../services/gateway/src/index";

async function main() {
  let networkAttempts = 0;
  const denyNetwork = (): never => {
    networkAttempts += 1;
    throw new Error("Network disabled in retained projection fixture");
  };
  globalThis.fetch = async () => denyNetwork();
  net.connect = denyNetwork;
  net.createConnection = denyNetwork;
  tls.connect = denyNetwork;
  http.request = denyNetwork;
  http.get = denyNetwork;
  https.request = denyNetwork;
  https.get = denyNetwork;
  const authority: AuthenticatedProjectionContext = {
    tenantId: "retained-fixture-tenant",
    workspaceId: "retained-fixture-workspace",
    principalId: "retained-fixture-user",
    hostname: "app.spineworkspace.com",
    roleIds: ["owner"],
    departmentIds: ["account-success"],
    industryId: null,
    policySnapshotId: "fixture-membership-v1",
    permissions: ["common:read", "work:read", "context:read"],
    entitlements: ["account-success-workbench"],
    effectiveCapabilities: ["*"],
    fieldPolicy: { allowedFieldIds: ["*"], deniedFieldIds: [] },
    contextLimits: {
      maxEntities: 100,
      maxRelationships: 500,
      relationshipDepth: 2,
      maxFields: 50,
      maxContextBytes: 131072,
    },
    interaction: {
      materialSignal: false,
      pendingProposalId: null,
      canApprovePendingProposal: false,
    },
    executableBindings: [],
  };
  const calls: { tenantId: string; entityTypes: readonly string[]; limit: number }[] = [];
  const statement = {
    bind() {
      return statement;
    },
    async all() {
      return { success: true, results: [] };
    },
    async first() {
      return null;
    },
  };
  const env = {
    DB: {
      prepare() {
        return statement;
      },
    },
    SPINE_ENTITY_READER: async (request: {
      tenantId: string;
      entityTypes: readonly string[];
      limit: number;
    }) => {
      calls.push(request);
      assert.equal(request.tenantId, authority.tenantId);
      return [
        {
          id: "fixture-row",
          tenant_id: authority.tenantId,
          entity_type: "Account",
          canonical_id: "retained-fixture-account",
          version: 3,
          name: "Retained fixture account",
          status: "active",
          payload: { arr: 120000 },
          source_connector: "fixture-company",
          source_record_id: "fixture-source-account",
          evidence_refs: [],
          created_at: "1790000000000",
          updated_at: "1790000500000",
          canonical_fields: null,
        },
      ];
    },
  } as unknown as Env;
  const url =
    "https://gateway.fixture.invalid/api/v1/projections/compose/account-success?view=accounts&projection=account-success";
  const response = await routeProjectionRequest(new Request(url), env, authority);
  assert.equal(response.status, 200);
  const body = (await response.json()) as {
    workbench: {
      tenant_id: string;
      workspace_id: string;
      composed_by: string;
      entities: Record<
        string,
        { id: string; name: string; tenant_id: string; source_tool: string; source_id: string }[]
      >;
    };
  };
  assert.equal(body.workbench.tenant_id, authority.tenantId);
  assert.equal(body.workbench.workspace_id, authority.workspaceId);
  assert.equal(body.workbench.composed_by, "projection-engine");
  assert.ok(calls.length > 0);
  const entities = Object.values(body.workbench.entities).flat();
  assert.equal(entities.length, 1);
  assert.equal(entities[0].id, "retained-fixture-account");
  assert.equal(entities[0].name, "Retained fixture account");
  assert.equal(entities[0].source_tool, "fixture-company");
  assert.equal(entities[0].source_id, "fixture-source-account");
  assert.equal(entities[0].tenant_id, authority.tenantId);
  const before = calls.length;
  assert.equal((await routeProjectionRequest(new Request(url), env)).status, 401);
  assert.equal(calls.length, before);
  assert.equal(
    (
      await routeProjectionRequest(
        new Request(url.replaceAll("account-success", "sales")),
        env,
        authority
      )
    ).status,
    403
  );
  assert.equal(calls.length, before);
  const forged = await routeProjectionRequest(
    new Request(url, {
      headers: {
        "x-tenant-id": "forged-tenant",
        "x-user-id": "forged-user",
        "x-workspace-id": "forged-workspace",
      },
    }),
    env,
    authority
  );
  assert.equal(forged.status, 200);
  assert.equal(((await forged.json()) as typeof body).workbench.tenant_id, authority.tenantId);
  const stalled = {
    ...env,
    PROJECTION_COMPOSE_DEADLINE_MS: "25",
    SPINE_ENTITY_READER: () => new Promise(() => undefined),
  } as unknown as Env;
  const unavailable = await routeProjectionRequest(new Request(url), stalled, authority);
  assert.equal(unavailable.status, 504);
  assert.deepEqual(await unavailable.json(), { error: "PROJECTION_TIMEOUT" });
  assert.equal(networkAttempts, 0);
  writeFileSync(
    process.env.RETAINED_PROJECTION_RECEIPT!,
    JSON.stringify(
      {
        fixture: true,
        networkAttempts,
        canonicalReaderCalls: calls.length,
        cases: [
          "Actual retained dispatcher composes canonical fixture evidence without apps",
          "Absent authority is denied before canonical read",
          "Unpermitted department denied before canonical read",
          "Caller identity headers cannot override retained authority",
          "Stalled canonical owner returns bounded JSON timeout without fake data",
        ],
        tenantPreserved: true,
        workspacePreserved: true,
        canonicalIdPreserved: true,
        sourceProvenancePreserved: true,
      },
      null,
      2
    ) + "\n"
  );
  console.log("retained-projection-fixture: passed");
}
void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
