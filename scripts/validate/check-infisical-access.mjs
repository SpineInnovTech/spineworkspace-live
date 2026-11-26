// Read-only vault access check. Never print credentials or raw server responses.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { resolveInfisicalToken, resolveInfisicalTokenSource, buildInfisicalEnvironment, classifyInfisicalFailure } from "../lib/infisical-access.mjs";

const token = resolveInfisicalToken(process.env);
const scopedProbe = process.argv.includes("--secret");
const secretName = scopedProbe ? process.argv[process.argv.indexOf("--secret") + 1] : undefined;
if (scopedProbe && (!secretName || !/^[A-Z][A-Z0-9_]{0,119}$/.test(secretName))) {
  console.log(JSON.stringify({ status: "invalid_secret_name" }));
  process.exit(2);
}
const allowedTools = scopedProbe ? ["get-secret"] : ["list-projects"];

const authMethod = process.env.INFISICAL_AUTH_METHOD || "access-token";
if (!["access-token", "universal-auth"].includes(authMethod)) {
  console.log(JSON.stringify({ status: "invalid_authentication_method" }));
  process.exit(2);
}
const required = authMethod === "universal-auth"
  ? ["INFISICAL_UNIVERSAL_AUTH_CLIENT_ID", "INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET"]
  : ["INFISICAL_TOKEN"];
const missing = required.filter(name => name === "INFISICAL_TOKEN" ? !token : !process.env[name]);
if (missing.length) {
  console.log(JSON.stringify({ status: "missing_authentication", missing }));
  process.exit(2);
}

const root = resolve(process.env.INFISICAL_MCP_ROOT || "/workspace/.tools/infisical-mcp");
const credentialSource = authMethod === "access-token" ? resolveInfisicalTokenSource(process.env) : "universal-auth";
let client;
let stage = "mcp_connection";
try {
  const require = createRequire(resolve(root, "package.json"));
  const { Client } = await import(pathToFileURL(require.resolve("@modelcontextprotocol/sdk/client/index.js")));
  const { StdioClientTransport } = await import(pathToFileURL(require.resolve("@modelcontextprotocol/sdk/client/stdio.js")));
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [resolve(root, "node_modules/@infisical/mcp/dist/index.js")],
    env: buildInfisicalEnvironment(process.env, authMethod, allowedTools),
    stderr: "pipe",
  });
  client = new Client({ name: "spine-deployment-access-check", version: "1.0.0" });
  // Drain server stderr without exposing API response details.
  transport.stderr?.on("data", () => {});
  await client.connect(transport);
  const { tools } = await client.listTools();
  if (tools.length !== allowedTools.length || tools.some(tool => !allowedTools.includes(tool.name))) {
    console.log(JSON.stringify({ status: "unexpected_tool_permissions" }));
    process.exitCode = 3;
  } else {
    stage = "vault_request";
    const result = await client.callTool(scopedProbe ? {
      name: "get-secret", arguments: {
        projectId: process.env.INFISICAL_PROJECT_ID || "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031",
        environmentSlug: process.env.INFISICAL_ENV || "prod",
        secretPath: process.env.INFISICAL_PATH || "/",
        secretName, includeImports: false, expandSecretReferences: false,
      },
    } : { name: "list-projects", arguments: {} }, undefined, { timeout: 20000 });
    const response = result.content?.filter(item => item.type === "text").map(item => item.text).join("\n") || "";
    // The server reports API failures in text as well as through isError.
    const verified = !result.isError && response.startsWith(scopedProbe ? "Secret retrieved successfully:" : "Projects retrieved successfully:");
    console.log(JSON.stringify({ status: verified ? "vault_access_verified" : classifyInfisicalFailure(response), stage, credential_source: credentialSource, read_only: true, secret_values_masked: true }));
    process.exitCode = verified ? 0 : 3;
  }
} catch (error) {
  const reason = classifyInfisicalFailure(error);
  console.log(JSON.stringify({ status: reason === "vault_access_failed" && stage === "mcp_connection" ? "mcp_connection_failed" : reason, stage, credential_source: credentialSource, read_only: true }));
  process.exitCode = 3;
} finally {
  await client?.close().catch(() => {});
}
