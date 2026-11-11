// Isolated synthetic owner transport. This process never calls a provider.
import { createServer } from "node:http";
import { handleConfiguration } from "./configuration-fixture.mjs";
import { handleWorkflowPanels } from "./workflow-panels-fixture.mjs";
import { handlePersonalIntake } from "./personal-intake-fixture.mjs";
import { readinessIdentity } from "./readiness-matrix.mjs";
import { handleIntegrationReadiness } from "./integration-readiness-fixture.mjs";
import { handleAccessGrantsReadiness } from "./access-grants-fixture.mjs";
const address = new URL(process.env.FIXTURE_GATEWAY_ORIGIN);
if (address.hostname !== "127.0.0.1" || address.protocol !== "http:")
  throw new Error("Loopback required");
const reply = (res, status, value) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
};
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, address);
    if (url.pathname === "/fixture-ready") return reply(res, 200, { fixture: true });
    const scope = readinessIdentity(req.headers.authorization);
    if (!scope) return reply(res, 401, {});
    if (url.pathname === "/api/v1/workbench/actor")
      return reply(res, 200, {
        actor_id: scope.user,
        roles: [scope.role],
        tenant_id: scope.tenant,
        workspace_id: scope.workspaceId,
      });
    if (req.headers["x-tenant-id"] !== scope.tenant) return reply(res, 403, {});
    if (scope.ownerStatus)
      return reply(res, scope.ownerStatus, { error: "fixture_owner_" + scope.ownerStatus });
    if (await handleIntegrationReadiness(req, res, url, scope)) return;
    if (await handleAccessGrantsReadiness(req, res, url, scope)) return;
    if (await handleConfiguration(req, res, url, scope)) return;
    if (await handlePersonalIntake(req, res, url, scope)) return;
    if (await handleWorkflowPanels(req, res, url, scope)) return;
    return reply(res, 404, { error: "fixture_route_not_found" });
  } catch {
    if (!res.headersSent) reply(res, 500, { error: "fixture_request_failed" });
    else res.end();
  }
}).listen(Number(address.port), "127.0.0.1");
