// Actual Gateway registry adapter and Tenants SQLite review owner. Registry read
// responses and product identity are synthetic; no provider or remote DB is used.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { registryOwnerFixture } from "../../../services/tenants/src/registry-review.fixtures";
import { handleRegistryConsoleGateway } from "../../../services/gateway/src/registry-console";
import type { EffectiveConfigBootState } from "../../../services/gateway/src/effective-config-boot";
const origin = new URL(process.env.FIXTURE_GATEWAY_ORIGIN!);
if (origin.hostname !== "127.0.0.1" || origin.protocol !== "http:")
  throw new Error("Loopback only");
const fixture = registryOwnerFixture(
  pathToFileURL(process.env.FIXTURE_REPO_ROOT + "/services/tenants/migrations/")
);
let readFailure = false,
  failReceipt = false,
  changed = false,
  failAfterWrite = false;
const boot: EffectiveConfigBootState = {
  status: "loaded",
  authority: "compiled",
  bundle: {
    provenance: {
      environment: "test",
      envConfigSha: "a".repeat(64),
      effectiveConfigSha: "b".repeat(64),
      hostDiscoverySha: "c".repeat(64),
      compilerVersion: "fixture",
    },
    config: {
      deploymentVars: {},
      layers: ["config/base.yaml"],
      sourceDefinitions: [{ kind: "Capability", id: "crm.read", version: "1" }],
      effective: {
        capabilities: [{ id: "crm.read" }],
        agents: [{ id: "fixture-agent" }],
      },
    },
  },
};
const integrationManagement = {
  fetch: async (request: Request) => {
    if (readFailure) return Response.json({}, { status: 503 });
    const path = new URL(request.url).pathname.split("/").pop();
    if (path === "authority")
      return Response.json({
        owner: "integration-management",
        version: "registry-authority.v1",
        declarationHash: "c".repeat(64),
        capabilityVersion: "fixture",
        integrationVersion: "fixture",
        runtimeAuthorization: "tenant_binding_and_governance",
        snapshotReviewsAuthorizeExecution: false,
      });
    const row = {
      id: "binding",
      tenantId: "ops",
      workspaceId: "ws",
      host: "fixture",
      transport: "mcp",
      authorizationStatus: changed ? "revoked" : "active",
      capabilityVersion: "1",
      health: "healthy",
      grantedScopes: [],
    };
    const values: Record<string, unknown> = {
      semantics: [{ id: "crm.read" }],
      tools: [
        {
          id: "fixture-tool",
          capabilityId: "crm.read",
          enabled: true,
          version: "1",
          transport: "mcp",
        },
      ],
      routes: [
        {
          routeId: "fixture-route",
          capabilityId: "crm.read",
          connectionBindingId: "binding",
          transport: "mcp",
        },
      ],
      bindings: [row],
      "host-inventory": [],
    };
    return path && path in values
      ? Response.json({
          [path === "host-inventory" ? "assets" : path]: values[path],
        })
      : Response.json({}, { status: 404 });
  },
};
const tenants = {
  fetch: async (request: Request) => {
    if (
      failReceipt &&
      request.method === "GET" &&
      /registry-reviews\/[a-f0-9-]+$/.test(new URL(request.url).pathname)
    )
      return Response.json({}, { status: 503 });
    const response = await fixture.fetch(request);
    if (failAfterWrite && request.method === "POST" && response.ok) {
      failReceipt = true;
      failAfterWrite = false;
    }
    return response;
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
        actor_id: "operator",
        tenant_id: "ops",
        workspace_id: "ws",
        roles: ["admin"],
      });
    const chunks: Uint8Array[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString();
    if (url.pathname === "/fixture-registry-control") {
      if (req.method === "POST") {
        const command = JSON.parse(raw || "{}");
        if (typeof command.readFailure === "boolean") readFailure = command.readFailure;
        if (typeof command.failReceipt === "boolean") failReceipt = command.failReceipt;
        if (typeof command.failAfterWrite === "boolean") failAfterWrite = command.failAfterWrite;
        if (typeof command.changed === "boolean") changed = command.changed;
        if (typeof command.revoked === "boolean")
          fixture.raw
            .prepare("UPDATE platform_operators SET status=?")
            .run(command.revoked ? "revoked" : "active");
      }
      return reply(200, {
        fixture: true,
        reviews: fixture.raw
          .prepare("SELECT request_key,snapshot_hash FROM platform_registry_reviews ORDER BY rowid")
          .all(),
      });
    }
    if (url.pathname.startsWith("/api/v1/control-registries")) {
      const request = new Request(url, {
        method: req.method,
        body: raw || undefined,
        headers: { "x-expected-workspace-id": "ws" },
      });
      const response = await handleRegistryConsoleGateway(request, fixture.scope, {
        tenants,
        integrationManagement,
        assertionSecret: fixture.secret,
        serviceSecret: "fixture-only",
        boot,
      });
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
