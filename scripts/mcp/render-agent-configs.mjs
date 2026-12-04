#!/usr/bin/env node
/**
 * Coding-agent MCP configs, rendered from one source (config/capabilities/agent-clients.json).
 *
 *   node scripts/mcp/render-agent-configs.mjs            write .mcp.json, .cursor/mcp.json, .vscode/mcp.json, opencode.json
 *   node scripts/mcp/render-agent-configs.mjs --check    fail if any client file differs from what the registry renders
 *   node scripts/mcp/render-agent-configs.mjs --probe    also contact every server: remote endpoints answer an MCP
 *                                                        initialize; npx packages and pinned versions exist on npm
 *
 * Each client loads the engineering profile's always_loaded servers plus its own extras. Connection details come from
 * config/capabilities/mcp-global.json. Secrets are never written: headers and env carry ${VAR} references only, in each
 * client's own syntax.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
const PLACEHOLDER = /\$\{([A-Z0-9_]+)(?::-([^}]*))?\}/g;
const LITERAL_SECRET =
  /(sk-[A-Za-z0-9]{8,}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-|eyJ[A-Za-z0-9_-]{20,}\.|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;

/** Registry `${VAR}` / `${VAR:-default}` placeholders in each client's own variable syntax. */
export function placeholders(value, format) {
  if (typeof value !== "string") return value;
  if (format === "claude-code") return value;
  if (format === "opencode") return value.replace(PLACEHOLDER, (_, name) => `{env:${name}}`);
  return value.replace(PLACEHOLDER, (_, name) => `\${env:${name}}`);
}

const mapValues = (object, fn) =>
  object ? Object.fromEntries(Object.entries(object).map(([k, v]) => [k, fn(v)])) : object;

/** The servers each client loads, with overrides applied, and the ids that were refused and why. */
export function selectServers(projection, profile, registry) {
  const byId = new Map(registry.servers.map((server) => [server.id, server]));
  const eligible = new Set(projection.eligibleStates);
  const refused = [];
  const clients = projection.clients.map((client) => {
    const ids = [...new Set([...profile.always_loaded, ...client.extra])];
    const servers = [];
    for (const id of ids) {
      const entry = byId.get(id);
      if (!entry) refused.push({ client: client.id, id, reason: "not in the MCP registry" });
      else if (!eligible.has(entry.state))
        refused.push({ client: client.id, id, reason: `registry state is ${entry.state}` });
      else {
        const override = projection.overrides?.[id] ?? {};
        const merged = { ...entry };
        for (const key of ["headers", "args", "env", "endpoint"])
          if (key in override) merged[key] = override[key];
        servers.push(merged);
      }
    }
    return { client, servers };
  });
  return { clients, refused };
}

export function renderServer(server, format) {
  const headers = mapValues(server.headers ?? undefined, (v) => placeholders(v, format));
  const env = mapValues(server.env ?? undefined, (v) => placeholders(v, format));
  const args = (server.args ?? []).map((v) => placeholders(v, format));
  const withOptional = (object) =>
    Object.fromEntries(
      Object.entries(object).filter(
        ([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)
      )
    );
  if (server.transport === "http") {
    if (format === "opencode")
      return withOptional({ type: "remote", url: server.endpoint, enabled: true, headers });
    if (format === "cursor") return withOptional({ url: server.endpoint, headers });
    return withOptional({ type: "http", url: server.endpoint, headers });
  }
  if (format === "opencode")
    return withOptional({
      type: "local",
      command: [server.command, ...args],
      enabled: true,
      environment: env,
    });
  if (format === "cursor") return withOptional({ command: server.command, args, env });
  return withOptional({ type: "stdio", command: server.command, args, env });
}

/** The full text of one client file. opencode.json keeps its other settings; only its `mcp` section is rendered. */
export function renderClientFile(client, servers, existingText) {
  const disabled = new Set(client.disabled ?? []);
  const rendered = Object.fromEntries(
    servers.map((server) => {
      const entry = renderServer(server, client.format);
      return [
        server.id,
        disabled.has(server.id) && "enabled" in entry ? { ...entry, enabled: false } : entry,
      ];
    })
  );
  let document;
  if (client.format === "opencode") document = { ...JSON.parse(existingText), mcp: rendered };
  else if (client.format === "vscode") document = { servers: rendered };
  else document = { mcpServers: rendered };
  const text = `${JSON.stringify(document, null, 2)}\n`;
  for (const server of servers) {
    for (const value of [
      ...Object.values(server.headers ?? {}),
      ...Object.values(server.env ?? {}),
    ])
      if (LITERAL_SECRET.test(String(value)))
        throw new Error(
          `${server.id}: a literal secret would be written to ${client.file}; use a \${VAR} reference`
        );
  }
  return text;
}

async function probeHttp(url) {
  if (/^http:\/\/(127\.0\.0\.1|localhost)/.test(url))
    return {
      result: "local-only",
      detail: "runs on the developer's machine; not reachable from here",
    };
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "spine-probe", version: "1" },
        },
      }),
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const challenge = response.headers.get("www-authenticate") ?? "";
    if (response.ok)
      return {
        result: "reachable",
        detail: `${response.status} initialize answered without sign-in`,
      };
    if (response.status === 401 || response.status === 403)
      return {
        result: "reachable",
        detail: `${response.status} sign-in required${/resource_metadata=/.test(challenge) ? ", OAuth discoverable" : challenge ? `, ${challenge.split(" ")[0]} challenge` : ""}`,
      };
    if (response.status >= 300 && response.status < 400)
      return {
        result: "redirect",
        detail: `${response.status} -> ${response.headers.get("location")}`,
      };
    return { result: "failing", detail: `${response.status} ${response.statusText}` };
  } catch (error) {
    return { result: "failing", detail: error.cause?.code ?? error.name ?? String(error) };
  }
}

async function probeStdio(server) {
  if (server.command !== "npx") {
    try {
      execFileSync("which", [server.command], { stdio: "ignore" });
      return { result: "reachable", detail: `${server.command} is installed here` };
    } catch {
      return {
        result: "local-only",
        detail: `${server.command} must be installed on the developer's machine`,
      };
    }
  }
  const spec = (server.args ?? []).find((arg) => !arg.startsWith("-"));
  const match = /^(@?[^@]+)(?:@(.+))?$/.exec(spec ?? "");
  if (!match) return { result: "failing", detail: `cannot read a package from ${spec}` };
  const [, name, version] = match;
  const response = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`);
  if (!response.ok) return { result: "failing", detail: `npm ${name} answered ${response.status}` };
  const meta = await response.json();
  const latest = meta["dist-tags"]?.latest;
  if (version && version !== "latest" && !meta.versions?.[version])
    return { result: "failing", detail: `${name}@${version} is not on npm` };
  const pinned = version && version !== "latest" ? version : "latest";
  return {
    result: "reachable",
    detail: `${name}@${pinned} on npm${version && version !== "latest" && version !== latest ? `; latest is ${latest}` : ""}`,
  };
}

export async function main(argv = process.argv.slice(2)) {
  const projection = read("config/capabilities/agent-clients.json");
  const { clients, refused } = selectServers(
    projection,
    read(projection.profile),
    read(projection.registry)
  );
  const drifted = [];
  for (const { client, servers } of clients) {
    const path = join(ROOT, client.file);
    let existing = "";
    try {
      existing = readFileSync(path, "utf8");
    } catch {}
    const text = renderClientFile(client, servers, existing || "{}");
    if (text === existing) continue;
    if (argv.includes("--check")) drifted.push(client.file);
    else {
      writeFileSync(path, text);
      process.stdout.write(`wrote ${client.file} (${servers.length} servers)\n`);
    }
  }
  for (const r of refused) process.stdout.write(`skip ${r.client}: ${r.id} (${r.reason})\n`);
  if (drifted.length) {
    process.stderr.write(
      `Agent MCP configs drifted from the registry: ${drifted.join(", ")}\nRun: node scripts/mcp/render-agent-configs.mjs\n`
    );
    return 1;
  }
  if (argv.includes("--check")) process.stdout.write("Agent MCP configs match the registry.\n");

  if (argv.includes("--probe")) {
    const unique = new Map(
      clients.flatMap(({ servers }) => servers.map((server) => [server.id, server]))
    );
    const rows = [];
    for (const server of unique.values()) {
      const probe =
        server.transport === "http" ? await probeHttp(server.endpoint) : await probeStdio(server);
      const loadedBy = clients
        .filter(({ servers }) => servers.some((s) => s.id === server.id))
        .map(({ client }) => client.id);
      rows.push({ id: server.id, transport: server.transport, ...probe, loadedBy });
      process.stdout.write(`${probe.result.padEnd(10)} ${server.id.padEnd(26)} ${probe.detail}\n`);
    }
    const jsonIndex = argv.indexOf("--json");
    if (jsonIndex >= 0)
      writeFileSync(
        argv[jsonIndex + 1],
        `${JSON.stringify({ probedAt: new Date().toISOString(), rows, refused }, null, 2)}\n`
      );
    return rows.some((row) => row.result === "failing") ? 2 : 0;
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`render-agent-configs: ${error.message}\n`);
      process.exit(1);
    }
  );
}
