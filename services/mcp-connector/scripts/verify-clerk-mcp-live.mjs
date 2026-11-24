#!/usr/bin/env node
/**
 * Live E2E after a human completes Clerk OAuth sign-in in an MCP host.
 * Environment (never commit token):
 *   MCP_RESOURCE_URL=https://mcp.spineworkspace.com/mcp
 *   CLERK_OAUTH_ISSUER=https://clerk.spineworkspace.com
 *   CLERK_TEST_OAUTH_ACCESS_TOKEN=<real delegated OAuth access token>
 *   CLERK_TEST_TENANT_ID=<existing active D1 membership tenant>
 *
 * A mocked unit test is not proof that the Clerk sign-in and hosted
 * registration have been configured. Run this against a deployed Worker.
 */
import assert from "node:assert/strict";

const resource = process.env.MCP_RESOURCE_URL || "https://mcp.spineworkspace.com/mcp";
const issuer = process.env.CLERK_OAUTH_ISSUER || "https://clerk.spineworkspace.com";
const token = process.env.CLERK_TEST_OAUTH_ACCESS_TOKEN;
const tenant = process.env.CLERK_TEST_TENANT_ID;

if (!token || !tenant) {
  console.error("Provide CLERK_TEST_OAUTH_ACCESS_TOKEN from a completed Clerk OAuth sign-in and CLERK_TEST_TENANT_ID.");
  process.exit(2);
}
const mcp = new URL(resource);
assert.equal(mcp.protocol, "https:");
assert.equal(mcp.pathname, "/mcp");
const metadataUrl = mcp.origin + "/.well-known/oauth-protected-resource" + mcp.pathname;

const protectedResource = await fetch(metadataUrl);
assert.equal(protectedResource.status, 200, "protected resource discovery");
const metadata = await protectedResource.json();
assert.equal(metadata.resource, resource);
assert.deepEqual(metadata.authorization_servers, [issuer]);

const asMetadataUrl = new URL("/.well-known/oauth-authorization-server", issuer).toString();
const serverDiscovery = await fetch(asMetadataUrl);
assert.equal(serverDiscovery.status, 200, "Clerk authorization-server discovery");
const asMetadata = await serverDiscovery.json();
assert.equal(asMetadata.issuer, issuer);

const rpc = (id, method, params) => ({
  jsonrpc: "2.0",
  id,
  method,
  ...(params !== undefined ? { params } : {}),
});
async function send(id, method, params, bearer = token) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": "2025-03-26",
    "x-tenant-id": tenant,
  };
  if (bearer) headers.Authorization = "Bearer " + bearer;
  const response = await fetch(resource, {
    method: "POST",
    headers,
    body: JSON.stringify(rpc(id, method, params)),
  });
  const body = await response.json();
  return { response, body };
}
const missing = await send(1, "tools/list", {}, null);
assert.equal(missing.response.status, 401, "missing token must be rejected");
assert.match(missing.response.headers.get("WWW-Authenticate") || "", /resource_metadata=/);

const initialized = await send(2, "initialize", {
  protocolVersion: "2025-03-26",
  capabilities: {},
  clientInfo: { name: "clerk-live-e2e", version: "1.0.0" },
});
assert.equal(initialized.response.status, 200, "authenticated MCP initialize");
assert.ok(initialized.body.result?.serverInfo, "MCP initialize result");

const listed = await send(3, "tools/list", {});
assert.equal(listed.response.status, 200, "authenticated MCP tool listing");
assert.ok(Array.isArray(listed.body.result?.tools));
assert.ok(listed.body.result.tools.some(tool => tool.name === "get_my_continuity"),
  "Clerk delegated scope + tenant policy must expose get_my_continuity");

const call = () => send(4, "tools/call", {
  name: "get_my_continuity",
  arguments: {},
});
const first = await call();
assert.equal(first.response.status, 200, "authenticated tool invocation");
assert.equal(first.body.result?.isError, undefined, JSON.stringify(first.body));
assert.ok(Array.isArray(first.body.result?.content), "tool content is real MCP result");

const concurrent = await Promise.all(Array.from({ length: 8 }, (_, idx) =>
  send(100 + idx, "tools/call", { name: "get_my_continuity", arguments: {} })
));
for (const [idx, result] of concurrent.entries()) {
  assert.equal(result.response.status, 200, "concurrent call status " + idx);
  assert.equal(result.body.id, 100 + idx, "request responses isolated");
  assert.equal(result.body.result?.isError, undefined, "governed tool call denied");
}

console.log("PASS: Clerk discovery, completed OAuth-token authentication, delegated tool call, missing-token challenge, and 8 concurrent calls.");
