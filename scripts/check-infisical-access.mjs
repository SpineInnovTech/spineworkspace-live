// Read-only vault access check. Never print credentials or raw server responses.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const authMethod = process.env.INFISICAL_AUTH_METHOD || "access-token";
if (!["access-token", "universal-auth"].includes(authMethod)) {
  console.log(JSON.stringify({ status: "invalid_authentication_method" }));
  process.exit(2);
}
const required = authMethod === "universal-auth"
  ? ["INFISICAL_UNIVERSAL_AUTH_CLIENT_ID", "INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET"]
  : ["INFISICAL_TOKEN"];
const missing = required.filter(name => !process.env[name]);
if (missing.length) {
  console.log(JSON.stringify({ status: "missing_authentication", missing }));
  process.exit(2);
}

const root = resolve(process.env.INFISICAL_MCP_ROOT || "/workspace/.tools/infisical-mcp");
let client;
try {
  const require = createRequire(resolve(root, "package.json"));
  const { Client } = await import(pathToFileURL(require.resolve("@modelcontextprotocol/sdk/client/index.js")));
  const { StdioClientTransport } = await import(pathToFileURL(require.resolve("@modelcontextprotocol/sdk/client/stdio.js")));
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [resolve(root, "node_modules/@infisical/mcp/dist/index.js")],
    env: {
      ...process.env,
      INFISICAL_AUTH_METHOD: authMethod,
      INFISICAL_ENABLED_TOOLS: "list-projects,list-secrets",
      INFISICAL_MASK_SECRET_VALUES: "true",
    },
    stderr: "pipe",
  });
  client = new Client({ name: "spine-deployment-access-check", version: "1.0.0" });
  await client.connect(transport);
  // Drain server stderr without exposing API response details.
  transport.stderr?.on("data", () => {});
  const { tools } = await client.listTools();
  if (tools.some(tool => !["list-projects", "list-secrets"].includes(tool.name))) {
    console.log(JSON.stringify({ status: "unexpected_tool_permissions" }));
    process.exitCode = 3;
  } else {
    const result = await client.callTool({ name: "list-projects", arguments: {} }, undefined, { timeout: 20000 });
    const response = result.content?.filter(item => item.type === "text").map(item => item.text).join("\n") || "";
    // The server reports API failures in text as well as through isError.
    const verified = !result.isError && response.startsWith("Projects retrieved successfully:");
    console.log(JSON.stringify({ status: verified ? "vault_access_verified" : "vault_access_failed", read_only: true, secret_values_masked: true }));
    process.exitCode = verified ? 0 : 3;
  }
} catch {
  console.log(JSON.stringify({ status: "mcp_connection_failed", read_only: true }));
  process.exitCode = 3;
} finally {
  await client?.close().catch(() => {});
}
