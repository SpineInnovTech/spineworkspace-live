import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  main,
  placeholders,
  renderClientFile,
  renderServer,
  selectServers,
} from "./render-agent-configs.mjs";

// Runtime-assembled secret-shaped fixture: the literal-secret guard still matches it.
const GITHUB_TOKEN_FIXTURE = ["ghp_", "testfixture", "0".repeat(20)].join("");

test("registry placeholders become each client's own variable syntax", () => {
  assert.equal(placeholders("Bearer ${DEVIN_API_KEY}", "claude-code"), "Bearer ${DEVIN_API_KEY}");
  assert.equal(placeholders("Bearer ${DEVIN_API_KEY}", "cursor"), "Bearer ${env:DEVIN_API_KEY}");
  assert.equal(placeholders("${SPINE_TENANT_ID:-dev}", "vscode"), "${env:SPINE_TENANT_ID}");
  assert.equal(placeholders("Bearer ${DEVIN_API_KEY}", "opencode"), "Bearer {env:DEVIN_API_KEY}");
});

test("each client format gets its own shape for remote and local servers", () => {
  const remote = { id: "r", transport: "http", endpoint: "https://x/mcp" };
  const local = {
    id: "l",
    transport: "stdio",
    command: "npx",
    args: ["-y", "pkg"],
    env: { T: "${T}" },
  };
  assert.deepEqual(renderServer(remote, "claude-code"), { type: "http", url: "https://x/mcp" });
  assert.deepEqual(renderServer(remote, "cursor"), { url: "https://x/mcp" });
  assert.deepEqual(renderServer(remote, "opencode"), {
    type: "remote",
    url: "https://x/mcp",
    enabled: true,
  });
  assert.deepEqual(renderServer(local, "opencode"), {
    type: "local",
    command: ["npx", "-y", "pkg"],
    enabled: true,
    environment: { T: "{env:T}" },
  });
  assert.deepEqual(renderServer(local, "vscode"), {
    type: "stdio",
    command: "npx",
    args: ["-y", "pkg"],
    env: { T: "${env:T}" },
  });
});

test("selection loads always_loaded plus extras, applies overrides, and refuses unknown or ineligible servers", () => {
  const registry = {
    servers: [
      {
        id: "a",
        state: "available",
        transport: "http",
        endpoint: "https://a",
        headers: { Authorization: "Bearer ${K}" },
      },
      { id: "b", state: "disabled", transport: "http", endpoint: "https://b" },
      { id: "c", state: "configured", transport: "http", endpoint: "https://c" },
    ],
  };
  const projection = {
    eligibleStates: ["available", "configured"],
    overrides: { a: { headers: null } },
    clients: [{ id: "x", extra: ["b", "c", "missing"] }],
  };
  const { clients, refused } = selectServers(projection, { always_loaded: ["a"] }, registry);
  assert.deepEqual(
    clients[0].servers.map((s) => s.id),
    ["a", "c"]
  );
  assert.equal(clients[0].servers[0].headers, null);
  assert.deepEqual(
    refused.map((r) => r.id),
    ["b", "missing"]
  );
});

test("a literal secret is never written, and opencode keeps its other settings", () => {
  const leaking = [
    {
      id: "s",
      transport: "http",
      endpoint: "https://s",
      headers: { Authorization: ["Bearer", GITHUB_TOKEN_FIXTURE].join(" ") },
    },
  ];
  assert.throws(
    () => renderClientFile({ id: "c", file: ".mcp.json", format: "claude-code" }, leaking, "{}"),
    /literal secret/
  );
  const text = renderClientFile(
    { id: "o", file: "opencode.json", format: "opencode" },
    [],
    JSON.stringify({ model: "m", mcp: { old: {} } })
  );
  assert.deepEqual(JSON.parse(text), { model: "m", mcp: {} });
});

test("the committed client files match the registry", async () => {
  assert.equal(await main(["--check"]), 0);
  const claude = JSON.parse(readFileSync(new URL("../../.mcp.json", import.meta.url), "utf8"));
  assert.ok(claude.mcpServers?.["iw-spine"], "Claude Code reads mcpServers");
  assert.equal(
    claude.mcpServers["iw-spine"].headers,
    undefined,
    "iw-spine signs in with OAuth, no host key header"
  );
});
