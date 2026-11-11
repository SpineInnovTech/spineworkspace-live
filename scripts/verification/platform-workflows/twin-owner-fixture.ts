// Actual Gateway domain gate + workspace Twin adapter + Intelligence SQLite
// proposal owner. Identity, model output and Pipeline admission are fixtures.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { domainRolesFixture } from "../../../services/tenants/src/domain-roles.fixtures";
import { handleWorkspaceTwinOperation as gatewayTwin } from "../../../services/gateway/src/intelligence-console";
import { handleWorkspaceTwinOperation as ownerTwin } from "../../../services/intelligence/src/console/workspace-twin";
import { changeIntelligenceControl } from "../../../services/intelligence/src/console/workspace-policy";
import { enforceDomainAccess } from "../../../services/gateway/src/domain-access-enforcement";
import { handleDomainRolesGateway } from "../../../services/gateway/src/domain-roles";
import { DEFAULT_WORKSPACE_INTELLIGENCE_POLICY } from "@spineworkspace/contracts";
import { modelFixture } from "./twin-model-fixture";
const origin = new URL(process.env.FIXTURE_GATEWAY_ORIGIN!);
if (origin.hostname !== "127.0.0.1" || origin.protocol !== "http:")
  throw new Error("Loopback only");
const fixture = domainRolesFixture(
  pathToFileURL(process.env.FIXTURE_REPO_ROOT + "/services/tenants/migrations/")
);
fixture.raw.exec(
  readFileSync(
    process.env.FIXTURE_REPO_ROOT +
      "/services/intelligence/migrations/0005_workspace_intelligence_console.sql",
    "utf8"
  )
);
fixture.raw.exec(
  "INSERT INTO active_work_context VALUES('domain-org','domain-admin','/workspace/work/sales/dashboard','sales','2099-01-01T00:00:00Z')"
);
const policy = (role = "contributor") =>
  JSON.stringify({
    domain_roles: {
      version: 1,
      grants: {
        sales: {
          role,
          decisionId: "fixture-role",
          changedAt: "2026-11-11T10:00:00Z",
          changedBy: "domain-admin",
        },
      },
    },
  });
fixture.raw
  .prepare("UPDATE tenant_users SET metadata=? WHERE id='member-admin'")
  .run(JSON.stringify({ work_profile: { role: "sales-rep" } }));
const scope = {
  tenantId: "domain-org",
  workspaceId: "domain-workspace",
  principalId: "domain-admin",
  role: "owner",
};
const control = structuredClone(DEFAULT_WORKSPACE_INTELLIGENCE_POLICY);
control.routing.enabled = true;
control.contributors = ["planner"];
await changeIntelligenceControl(fixture.db, scope, {
  revision: 0,
  requestKey: "fixture-activation",
  policy: control,
});
const catalog = {
  openrouter: {
    id: "openrouter",
    name: "Fixture",
    env: ["OPENROUTER_API_KEY"],
    npm: "@openrouter/ai-sdk-provider",
    api: "https://provider.fixture/v1",
    models: {
      "fixture-model": {
        id: "fixture-model",
        name: "Fixture model",
        tool_call: true,
        limit: { context: 128000, output: 4096 },
        cost: { input: 0, output: 0 },
      },
    },
  },
};
// No real network is available to the owner fixture, even if an accidental
// provider path is invoked. Only this synthetic catalog read is recognized.
globalThis.fetch = async (input) => {
  if (String(input) === "https://catalog.fixture/models") return Response.json(catalog);
  throw new Error("fixture_external_request_denied");
};
const node = {
  id: "account-fixture",
  label: "Admitted fixture company",
  type: "Account",
  version: 1,
  source: "fixture",
  admittedAt: "2026-11-11T09:00:00Z",
  evidenceRef: `intake:${"a".repeat(64)}`,
};
let armReadback = false,
  failReadback = false,
  admissionRemoved = false;
const runtime = {
  DB: fixture.db,
  SERVICE_SECRET: "fixture-owner-service",
  MODELS_DEV_CATALOG_URL: "https://catalog.fixture/models",
  OPENROUTER_API_KEY: "fixture-model-only",
  PIPELINE: {
    fetch: async (request: Request) => {
      if (
        request.headers.get("x-workspace-id") !== scope.workspaceId ||
        request.headers.get("x-actor-id") !== scope.principalId ||
        request.headers.get("x-tenant-id") !== scope.tenantId
      )
        return Response.json({}, { status: 403 });
      const ref = new URL(request.url).searchParams.get("entity_ref"),
        evidence = {
          scope: {
            tenantId: scope.tenantId,
            workspaceId: scope.workspaceId,
            principalId: scope.principalId,
          },
          observedAt: "2026-11-11T10:00:00Z",
        };
      if (ref)
        return ref === node.id && !admissionRemoved
          ? Response.json({
              ...evidence,
              version: "workspace-entity.v1",
              requestedRef: ref,
              entity: { ...node, data: { name: node.label } },
            })
          : Response.json({}, { status: 404 });
      return Response.json({
        ...evidence,
        version: "context-graph.v1",
        nodes: admissionRemoved ? [] : [node],
        edges: [],
        truncated: false,
      });
    },
  },
};
const server = createServer(async (req, res) => {
  const reply = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  try {
    const url = new URL(req.url!, origin);
    if (url.pathname === "/fixture-ready") return reply(200, { fixture: true });
    if (req.headers.authorization !== "Bearer local-operator") return reply(401, {});
    if (url.pathname === "/api/v1/workbench/actor")
      return reply(200, {
        actor_id: scope.principalId,
        tenant_id: scope.tenantId,
        workspace_id: scope.workspaceId,
        roles: ["owner"],
      });
    const chunks: Uint8Array[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    if (url.pathname === "/fixture-twin-control") {
      if (req.method === "POST") {
        const command = JSON.parse(body || "{}");
        if (typeof command.armReadback === "boolean") armReadback = command.armReadback;
        if (typeof command.admissionRemoved === "boolean")
          admissionRemoved = command.admissionRemoved;
        if (typeof command.partial === "boolean") modelFixture.partial = command.partial;
        if (
          typeof command.domain === "string" &&
          ["sales", "finance", "personal"].includes(command.domain)
        ) {
          fixture.raw
            .prepare(
              "UPDATE active_work_context SET route=?,department=? WHERE user_id='domain-admin'"
            )
            .run(
              command.domain === "personal"
                ? "/workspace/personal/tasks"
                : `/workspace/work/${command.domain}/dashboard`,
              command.domain
            );
        }
        if (command.restricted === true)
          fixture.raw
            .prepare("UPDATE tenant_users SET metadata=? WHERE id='member-admin'")
            .run(
              JSON.stringify({
                domain_roles: {
                  version: 1,
                  grants: {
                    sales: {
                      role: "revoked",
                      decisionId: "s",
                      changedAt: "2026-11-11T10:00:00Z",
                      changedBy: "admin",
                    },
                    finance: {
                      role: "contributor",
                      decisionId: "f",
                      changedAt: "2026-11-11T10:00:00Z",
                      changedBy: "admin",
                    },
                  },
                },
              })
            );
        if (typeof command.revoked === "boolean")
          fixture.raw
            .prepare("UPDATE tenant_users SET metadata=? WHERE id='member-admin'")
            .run(policy(command.revoked ? "revoked" : "contributor"));
      }
      return reply(200, {
        fixture: true,
        models: modelFixture,
        plans: fixture.raw
          .prepare("SELECT id,status,tenant_id,workspace_id,actor_id FROM workspace_twin_plans")
          .all(),
      });
    }
    if (url.pathname.startsWith("/api/v1/access/domain-roles")) {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers))
        if (typeof value === "string") headers.set(key, value);
      const response = await handleDomainRolesGateway(
        new Request(url, { method: req.method, headers, body: body || undefined }),
        {
          tenantId: scope.tenantId,
          workspaceId: scope.workspaceId,
          actorId: scope.principalId,
          membershipRole: "owner",
          productSessionVerified: true,
        },
        { tenants: fixture, assertionSecret: fixture.secret }
      );
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    if (url.pathname.startsWith("/api/v1/cognitive/twin/")) {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers))
        if (typeof value === "string") headers.set(key, value);
      const request = new Request(url, { method: req.method, headers, body: body || undefined });
      const denial = await enforceDomainAccess(request, fixture.db, {
        tenantId: scope.tenantId,
        workspaceId: scope.workspaceId,
        actorId: scope.principalId,
      });
      if (denial) {
        res.writeHead(denial.status, Object.fromEntries(denial.headers));
        res.end(await denial.text());
        return;
      }
      const response = await gatewayTwin(
        request,
        {
          tenantId: scope.tenantId,
          workspaceId: scope.workspaceId,
          actorId: scope.principalId,
          membershipRole: "owner",
          productSessionVerified: true,
        },
        {
          DB: fixture.db,
          serviceSecret: runtime.SERVICE_SECRET,
          intelligence: {
            fetch: async (request) => {
              if (request.method === "GET" && failReadback) {
                failReadback = false;
                return Response.json({}, { status: 503 });
              }
              return ownerTwin(request, runtime);
            },
          },
        }
      );
      if (url.pathname.endsWith("/assign") && response.ok && armReadback) {
        armReadback = false;
        failReadback = true;
      }
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    return reply(404, {});
  } catch {
    reply(500, { error: "fixture_failure" });
  }
});
server.listen(Number(origin.port), "127.0.0.1");
process.once("SIGTERM", () =>
  server.close(() => {
    fixture.raw.close();
    process.exit(0);
  })
);
