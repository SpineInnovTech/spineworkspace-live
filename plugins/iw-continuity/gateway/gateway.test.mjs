import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { configProblems, extractText, handleRpc, loadConfig, sessionKeyFor, slug, TOOLS } from "./core.mjs";
import worker, { safeEqual } from "./worker.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const KEY = "test-api-server-key";
const TOKEN = "t".repeat(40);

function configured(overrides = {}) {
  return loadConfig({ HERMES_API_URL: "https://hermes.example/v1/", HERMES_API_KEY: KEY, ...overrides });
}

function recordingFetch(reply) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init, body: init?.body ? JSON.parse(init.body) : undefined });
    return typeof reply === "function" ? reply(url, init) : reply;
  };
  return { impl, calls };
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

test("loadConfig normalises the URL and never needs a model", () => {
  const config = configured();
  assert.equal(config.baseUrl, "https://hermes.example");
  assert.equal(config.model, "hermes-agent");
  assert.equal(config.sessionPrefix, "claude");
  assert.deepEqual(configProblems(config), []);
});

test("configProblems explains each missing setting", () => {
  const problems = configProblems(loadConfig({}));
  assert.equal(problems.length, 2);
  assert.match(problems[0], /HERMES_API_URL/);
  assert.match(problems[1], /API_SERVER_KEY/);
  assert.match(configProblems(loadConfig({ HERMES_API_URL: "hermes.example", HERMES_API_KEY: "k" }))[0], /https:\/\//);
});

test("slug and session keys are stable and safe", () => {
  assert.equal(slug("Connector Marketplace / v2!"), "connector-marketplace-v2");
  assert.equal(slug("   "), "default");
  assert.equal(sessionKeyFor(configured(), undefined), "claude:default");
  assert.equal(sessionKeyFor(configured({ HERMES_SESSION_PREFIX: "Claude AI" }), "YC proof"), "claude-ai:yc-proof");
});

test("extractText reads Responses and chat payload shapes", () => {
  assert.equal(extractText({ output_text: " done " }), "done");
  assert.equal(
    extractText({
      output: [
        { type: "reasoning", content: [{ type: "output_text", text: "hidden" }] },
        { type: "message", content: [{ type: "output_text", text: "line 1" }, { type: "output_text", text: "line 2" }] },
      ],
    }),
    "line 1\nline 2"
  );
  assert.equal(extractText({ choices: [{ message: { content: "chat" } }] }), "chat");
  assert.equal(extractText({ id: "x" }), "");
});

test("initialize negotiates a supported protocol version", async () => {
  const ctx = { config: configured(), fetch: async () => assert.fail("no upstream call expected") };
  const known = await handleRpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } }, ctx);
  assert.equal(known.result.protocolVersion, "2025-06-18");
  assert.deepEqual(known.result.capabilities, { tools: { listChanged: false } });
  const unknown = await handleRpc({ jsonrpc: "2.0", id: 2, method: "initialize", params: { protocolVersion: "1999-01-01" } }, ctx);
  assert.equal(unknown.result.protocolVersion, "2025-06-18");
});

test("tools/list exposes exactly hermes_ask and hermes_status", async () => {
  const response = await handleRpc({ jsonrpc: "2.0", id: 3, method: "tools/list" }, { config: configured() });
  assert.deepEqual(
    response.result.tools.map((tool) => tool.name),
    ["hermes_ask", "hermes_status"]
  );
  assert.equal(TOOLS[0].inputSchema.required[0], "message");
});

test("hermes_ask calls /v1/responses with the session key and returns the text", async () => {
  const { impl, calls } = recordingFetch(jsonResponse({ id: "resp_1", output_text: "Hermes says hi" }));
  const response = await handleRpc(
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "hermes_ask", arguments: { message: "Summarise today", conversation: "Daily Brief" } },
    },
    { config: configured(), fetch: impl }
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://hermes.example/v1/responses");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers.Authorization, `Bearer ${KEY}`);
  assert.equal(calls[0].init.headers["X-Hermes-Session-Key"], "claude:daily-brief");
  assert.deepEqual(calls[0].body, { model: "hermes-agent", input: "Summarise today", stream: false });
  assert.equal(response.result.isError, undefined);
  assert.match(response.result.content[0].text, /^Hermes says hi/);
  assert.match(response.result.content[0].text, /conversation claude:daily-brief/);
});

test("hermes_ask reports upstream failures as tool errors with a fix hint", async () => {
  const { impl } = recordingFetch(new Response("bad key", { status: 401 }));
  const response = await handleRpc(
    { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "hermes_ask", arguments: { message: "x" } } },
    { config: configured(), fetch: impl }
  );
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /HTTP 401/);
  assert.match(response.result.content[0].text, /API_SERVER_KEY/);
});

test("hermes_ask refuses to run unconfigured and never calls upstream", async () => {
  const response = await handleRpc(
    { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "hermes_ask", arguments: { message: "x" } } },
    { config: loadConfig({}), fetch: async () => assert.fail("must not call upstream") }
  );
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /HERMES_API_URL is not set/);
});

test("hermes_ask treats an empty answer as an error, not success", async () => {
  const { impl } = recordingFetch(jsonResponse({ id: "resp_2", output: [] }));
  const response = await handleRpc(
    { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "hermes_ask", arguments: { message: "x" } } },
    { config: configured(), fetch: impl }
  );
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /without any text/);
});

test("hermes_ask turns a timeout into an actionable message", async () => {
  const slow = (url, init) =>
    new Promise((_, reject) => {
      init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
    });
  const response = await handleRpc(
    { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "hermes_ask", arguments: { message: "x" } } },
    { config: configured({ HERMES_TIMEOUT_MS: "20" }), fetch: slow }
  );
  assert.equal(response.result.isError, true);
  assert.match(response.result.content[0].text, /did not answer within/);
});

test("hermes_status reports models from /v1/models", async () => {
  const { impl, calls } = recordingFetch(jsonResponse({ data: [{ id: "hermes-agent" }] }));
  const response = await handleRpc(
    { jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "hermes_status", arguments: {} } },
    { config: configured(), fetch: impl }
  );
  assert.equal(calls[0].url, "https://hermes.example/v1/models");
  assert.match(response.result.content[0].text, /reachable at https:\/\/hermes\.example .*Models: hermes-agent/);
});

test("protocol edge cases: notifications, unknown tool, unknown method, bad request", async () => {
  const ctx = { config: configured() };
  assert.equal(await handleRpc({ jsonrpc: "2.0", method: "notifications/initialized" }, ctx), null);
  assert.equal((await handleRpc({ jsonrpc: "2.0", id: 10, method: "ping" }, ctx)).result.constructor, Object);
  assert.equal(
    (await handleRpc({ jsonrpc: "2.0", id: 11, method: "tools/call", params: { name: "rm_rf" } }, ctx)).error.code,
    -32602
  );
  assert.equal((await handleRpc({ jsonrpc: "2.0", id: 12, method: "resources/list" }, ctx)).error.code, -32601);
  assert.equal((await handleRpc({ id: 13, method: "ping" }, ctx)).error.code, -32600);
});

test("safeEqual compares exactly", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abd"), false);
  assert.equal(safeEqual("abc", "abcd"), false);
});

test("worker: health is public, MCP requires the token", async () => {
  const env = { GATEWAY_TOKEN: TOKEN, HERMES_API_URL: "https://hermes.example", HERMES_API_KEY: KEY };
  const health = await worker.fetch(new Request("https://gw.example/health"), env);
  assert.equal(health.status, 200);
  assert.doesNotMatch(await health.text(), /hermes\.example|test-api-server-key/);

  const init = { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) };
  assert.equal((await worker.fetch(new Request("https://gw.example/mcp", init), env)).status, 401);
  assert.equal((await worker.fetch(new Request("https://gw.example/mcp/wrong", init), env)).status, 401);

  const viaPath = await worker.fetch(new Request(`https://gw.example/mcp/${TOKEN}`, init), env);
  assert.equal(viaPath.status, 200);
  assert.equal((await viaPath.json()).result.tools.length, 2);

  const viaHeader = await worker.fetch(
    new Request("https://gw.example/mcp", { ...init, headers: { Authorization: `Bearer ${TOKEN}` } }),
    env
  );
  assert.equal(viaHeader.status, 200);
});

test("worker: fails closed without a strong token; rejects GET, batches and notifications get 202", async () => {
  const init = { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" }) };
  assert.equal((await worker.fetch(new Request(`https://gw.example/mcp/${TOKEN}`, init), { GATEWAY_TOKEN: "short" })).status, 500);

  const env = { GATEWAY_TOKEN: TOKEN };
  assert.equal((await worker.fetch(new Request(`https://gw.example/mcp/${TOKEN}`), env)).status, 405);
  const batch = await worker.fetch(
    new Request(`https://gw.example/mcp/${TOKEN}`, { method: "POST", body: JSON.stringify([{ jsonrpc: "2.0", id: 1, method: "ping" }]) }),
    env
  );
  assert.equal(batch.status, 400);
  const note = await worker.fetch(
    new Request(`https://gw.example/mcp/${TOKEN}`, {
      method: "POST",
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    }),
    env
  );
  assert.equal(note.status, 202);
  assert.equal((await worker.fetch(new Request("https://gw.example/other"), env)).status, 404);
});

test("stdio transport end to end against a local Hermes-shaped API server", async (t) => {
  const seen = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      seen.push({ method: req.method, url: req.url, auth: req.headers.authorization, session: req.headers["x-hermes-session-key"] });
      if (req.headers.authorization !== `Bearer ${KEY}`) {
        res.writeHead(401).end("unauthorized");
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      if (req.url === "/v1/models") {
        res.end(JSON.stringify({ data: [{ id: "hermes-agent" }] }));
      } else {
        const input = JSON.parse(body).input;
        res.end(JSON.stringify({ id: "resp_e2e", output: [{ type: "message", content: [{ type: "output_text", text: `echo: ${input}` }] }] }));
      }
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const { port } = server.address();

  const child = spawn(process.execPath, [join(HERE, "stdio.mjs")], {
    env: { PATH: process.env.PATH, HERMES_API_URL: `http://127.0.0.1:${port}`, HERMES_API_KEY: KEY, NO_PROXY: "127.0.0.1", no_proxy: "127.0.0.1" },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));
  child.stderr.on("data", (chunk) => (stderr += chunk));

  const messages = [
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "0" } } },
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "hermes_ask", arguments: { message: "ping from claude", conversation: "e2e" } } },
    { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "hermes_status", arguments: {} } },
  ];
  child.stdin.end(`${messages.map((m) => JSON.stringify(m)).join("\n")}\nnot json\n`);
  const code = await new Promise((resolve) => child.on("close", resolve));

  assert.equal(code, 0, stderr);
  const responses = stdout.trim().split("\n").map((line) => JSON.parse(line));
  const byId = new Map(responses.map((r) => [r.id, r]));
  assert.equal(responses.length, 5, stdout);
  assert.equal(byId.get(1).result.serverInfo.name, "iw-nous-hermes-gateway");
  assert.equal(byId.get(2).result.tools.length, 2);
  assert.match(byId.get(3).result.content[0].text, /^echo: ping from claude/);
  assert.match(byId.get(4).result.content[0].text, /Models: hermes-agent/);
  assert.equal(byId.get(null).error.code, -32700);
  // Requests run concurrently (MCP allows several in flight), so order is not fixed.
  assert.deepEqual(
    seen.map((s) => `${s.method} ${s.url} ${s.session ?? "-"}`).sort(),
    ["GET /v1/models -", "POST /v1/responses claude:e2e"]
  );
});
