// Actual Gateway adapter + Tenants SQLite authority. Identity is synthetic and
// loopback only. No provider access, remote service or published auth is involved.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { domainRolesFixture } from "../../../services/tenants/src/domain-roles.fixtures";
import { handleDomainRolesGateway } from "../../../services/gateway/src/domain-roles";
import { enforceDomainAccess } from "../../../services/gateway/src/domain-access-enforcement";
const origin = new URL(process.env.FIXTURE_GATEWAY_ORIGIN!);
if (origin.hostname !== "127.0.0.1" || origin.protocol !== "http:")
  throw new Error("Loopback only");
const fixture = domainRolesFixture(
  pathToFileURL(process.env.FIXTURE_REPO_ROOT + "/services/tenants/migrations/")
);
let failReadback = false,
  failReads = false,
  armReadback = false;
const server = createServer(async (req, res) => {
  const reply = (status: number, value: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(value));
  };
  try {
    const url = new URL(req.url!, origin);
    if (url.pathname === "/fixture-ready") return reply(200, { fixture: true });
    if (req.headers.authorization !== "Bearer local-operator") return reply(401, {});
    if (url.pathname === "/api/v1/workbench/actor")
      return reply(200, {
        actor_id: "domain-admin",
        tenant_id: "domain-org",
        workspace_id: "domain-workspace",
        roles: ["owner"],
      });
    const chunks: Uint8Array[] = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    if (url.pathname === "/fixture-domain-control") {
      if (req.method === "POST") {
        const control = JSON.parse(body || "{}");
        if (typeof control.armReadback === "boolean") armReadback = control.armReadback;
        if (typeof control.failReadback === "boolean") failReadback = control.failReadback;
        if (typeof control.failReads === "boolean") failReads = control.failReads;
        if (typeof control.revoked === "boolean")
          fixture.raw
            .prepare("UPDATE tenant_users SET status=? WHERE id='member-admin'")
            .run(control.revoked ? "revoked" : "active");
        if (control.changeReview === true)
          fixture.raw.exec(
            "UPDATE tenant_users SET metadata=json_set(metadata,'$.fixture_revision',1) WHERE id='mem:domain-org:domain-member'"
          );
      }
      const scope = {
        tenantId: "domain-org",
        workspaceId: "domain-workspace",
        actorId: "domain-member",
      };
      const read = await enforceDomainAccess(
        new Request("https://gateway/api/v1/projections/profile?projection=sales"),
        fixture.db,
        scope
      );
      const write = await enforceDomainAccess(
        new Request("https://gateway/api/v1/workbench/capabilities/crm.account.update/invoke", {
          method: "POST",
        }),
        fixture.db,
        scope
      );
      return reply(200, {
        fixture: true,
        audit: fixture.raw
          .prepare(
            "SELECT id,decision,correlation_id FROM membership_audit WHERE action='domain_role.changed' ORDER BY rowid"
          )
          .all(),
        salesReadStatus: read?.status ?? 200,
        salesPrepareStatus: write?.status ?? 200,
      });
    }
    if (url.pathname.startsWith("/api/v1/access/domain-roles")) {
      const request = new Request(url, {
        method: req.method,
        body: body || undefined,
        headers: {
          "x-expected-workspace-id": "domain-workspace",
          "content-type": "application/json",
        },
      });
      const tenants = {
        fetch: async (request: Request) => {
          if (request.method === "GET" && (failReads || failReadback)) {
            failReadback = false;
            return Response.json({}, { status: 503 });
          }
          return fixture.fetch(request);
        },
      };
      const response = await handleDomainRolesGateway(
        request,
        {
          tenantId: "domain-org",
          workspaceId: "domain-workspace",
          actorId: "domain-admin",
          membershipRole: "owner",
          productSessionVerified: true,
        },
        { tenants, assertionSecret: fixture.secret }
      );
      if (req.method === "PUT" && response.ok && armReadback) {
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
