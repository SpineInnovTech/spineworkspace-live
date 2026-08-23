import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const required = [
  "plugins/iw-spine-network/.codex-plugin/plugin.json",
  "plugins/iw-spine-network/.mcp.json",
  "plugins/iw-spine-network/skills/iw-spine-network/SKILL.md",
  "plugins/iw-spine-network/submission/test-cases.md",
  "docs/deployment/IW_SPINE_NETWORK_OPENAI_PLUGIN_RELEASE.md",
  "services/mcp-connector/server.json",
];

const failures = [];
for (const relativePath of required) {
  if (!existsSync(resolve(root, relativePath))) {
    failures.push(`Missing required release artifact: ${relativePath}`);
  }
}

const readJson = (relativePath) => JSON.parse(readFileSync(resolve(root, relativePath), "utf8"));

if (failures.length === 0) {
  const plugin = readJson("plugins/iw-spine-network/.codex-plugin/plugin.json");
  const mcp = readJson("plugins/iw-spine-network/.mcp.json");
  const server = readJson("services/mcp-connector/server.json");
  const endpoint = mcp.mcpServers?.["iw-spine-network"]?.url;

  if (plugin.name !== "iw-spine-network") failures.push("Plugin name must be iw-spine-network.");
  if (plugin.mcpServers !== "./.mcp.json")
    failures.push("Plugin must reference its MCP configuration.");
  if (endpoint !== "https://mcp.integratewise.ai/mcp") {
    failures.push("Plugin MCP endpoint must be the canonical production endpoint.");
  }
  if (server.authentication?.issuer !== "https://auth.integratewise.ai") {
    failures.push("MCP server must advertise One-Auth as the OAuth issuer.");
  }
  if (server.authentication?.resource !== "https://mcp.integratewise.ai") {
    failures.push("MCP server must advertise the canonical resource identifier.");
  }
  if (plugin.interface?.developerName !== "IntegrateWise") {
    failures.push("Plugin publisher must be IntegrateWise.");
  }
}

if (failures.length > 0) {
  console.error("OpenAI plugin readiness check failed:\n- " + failures.join("\n- "));
  process.exit(1);
}

console.log("OpenAI plugin release artifacts are structurally ready.");
console.log(
  "Live OAuth, Governance, publisher verification, and OpenAI review remain evidence gates."
);
