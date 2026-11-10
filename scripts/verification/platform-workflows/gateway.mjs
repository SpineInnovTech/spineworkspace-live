// Isolated synthetic owner transport. This process never calls a provider.
import { createServer } from "node:http";
import { handleConfiguration } from "./configuration-fixture.mjs";
import { handleWorkflowPanels } from "./workflow-panels-fixture.mjs";
import { handlePersonalIntake } from "./personal-intake-fixture.mjs";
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
    if (req.headers.authorization !== "Bearer local-operator") return reply(res, 401, {});
    const scope = {
      tenant: "fixture-operator-org",
      workspaceId: "local-test-workspace",
      user: "local-operator",
      role: "admin",
    };
    if (url.pathname === "/api/v1/workbench/actor")
      return reply(res, 200, {
        actor_id: scope.user,
        roles: [scope.role],
        tenant_id: scope.tenant,
        workspace_id: scope.workspaceId,
      });
    if (req.headers["x-tenant-id"] !== scope.tenant) return reply(res, 403, {});
    if (await handleConfiguration(req, res, url, scope)) return;
    if (await handlePersonalIntake(req, res, url, scope)) return;
    if (await handleWorkflowPanels(req, res, url, scope)) return;
    return reply(res, 404, { error: "fixture_route_not_found" });
  } catch {
    if (!res.headersSent) reply(res, 500, { error: "fixture_request_failed" });
    else res.end();
  }
}).listen(Number(address.port), "127.0.0.1");
