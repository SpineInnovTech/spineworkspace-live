#!/usr/bin/env node
/**
 * External coverage gate (ADR-2026-11-26-03 decision 2): every external service and credential the code uses is
 * declared in its canonical home.
 *
 *   node scripts/validate/check-external-coverage.mjs                 report
 *   node scripts/validate/check-external-coverage.mjs --check         fail on anything undeclared that is not in the baseline,
 *                                                            and on baseline entries that are no longer used
 *   node scripts/validate/check-external-coverage.mjs --json <path>   also write the machine-readable inventory (Admin, Monitor)
 *   node scripts/validate/check-external-coverage.mjs --write-baseline  record today's undeclared items (ratchet starting point)
 *
 * Hosts are read from code that can call a service: services/<name>/src, packages/<name>/src, app lib/, app/api/ and
 * server/ code, and scripts/. UI components only link to sites, so they are not scanned. A host is declared when it
 * is internal, an example, a static asset, a provider (config/providers/provider-registry.json ids and aliases), a
 * customer connector (config/connectors/catalog-curation.json, the registry's connectorApiDomains, or a connector
 * module under packages/connectors/src named after it), or an AI host (config/hosts/host-adapters.json).
 *
 * A credential is an environment name that looks like a key, token, secret or password. It is declared when
 * infra/secrets/registry.yaml names it. Values are never read.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BASELINE = "config/providers/external-coverage.baseline.json";
const SERVER_CODE =
  /^(services\/[^/]+\/src|packages\/[^/]+\/src|apps\/[^/]+\/(lib|app\/api|src\/server|server)|scripts)\//;
const UI_PACKAGE = /^packages\/(ui|design-system|knowledge-bank-ui|one-access-ui)\//;
const NOT_RUNTIME =
  /(\.test\.|\.spec\.|__tests__|\/tests?\/|\/fixtures?\/|\.generated\.|\/components\/)/;
const SOURCE = /\.(ts|tsx|js|mjs|cjs)$/;
const HOST = /https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi;
const ENV =
  /(?:process\.env|import\.meta\.env|\benv)\??\.([A-Z][A-Z0-9_]{2,})|\benv\[["']([A-Z][A-Z0-9_]{2,})["']\]/g;
const CREDENTIAL =
  /(API_KEY|_KEY$|_TOKEN$|TOKEN_|SECRET|PASSWORD|PRIVATE_KEY|CLIENT_SECRET|CREDENTIAL)/;
const PUBLIC_ENV = /^(NEXT_PUBLIC_|VITE_|PUBLIC_)/;
const INTERNAL =
  /(\.internal$|\.workers\.dev$|(^|\.)(spineworkspace|integratewise|spineinnovtech)\.[a-z]+$|^(localhost|127\.0\.0\.1)$)/;
const EXAMPLE =
  /(\.(example|fixture|test|invalid|local)$|(^|\.)example\.(com|org|net)$|(^|\.)(provider|yourdomain|your-app)\.com$|(^|\.)(evil|attacker)(-[a-z0-9-]+)?\.[a-z]+$)/;
const ASSET =
  /(w3\.org|json-schema|schema\.org|jsdelivr|unpkg|cdnjs|gstatic|fonts\.|thesvg|svgrepo|simpleicons|clearbit|gravatar|githubusercontent|githubassets|shields\.io|wikimedia|wikipedia|worldvectorlogo|ogp\.me|purl\.org|xmlsoap)/;

const read = (rel) => readFileSync(join(ROOT, rel), "utf8");
const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** The registrable domain: api.example.co.uk -> example.co.uk, api.hubapi.com -> hubapi.com. */
export function baseDomain(host) {
  const parts = host.toLowerCase().split(".");
  if (
    parts.length >= 3 &&
    ["co", "com", "ac", "gov", "org"].includes(parts.at(-2)) &&
    parts.at(-1).length === 2
  )
    return parts.slice(-3).join(".");
  return parts.slice(-2).join(".");
}

export function loadDeclarations() {
  const providers = JSON.parse(read("config/providers/provider-registry.json"));
  const curation = JSON.parse(read("config/connectors/catalog-curation.json"));
  const hosts = JSON.parse(read("config/hosts/host-adapters.json"));
  const providerKeys = new Map();
  for (const provider of providers.providers) {
    for (const alias of [provider.id, provider.name, ...(provider.aliases ?? [])]) {
      const a = String(alias).toLowerCase();
      if (a.includes(".")) providerKeys.set(baseDomain(a), provider.id);
      else providerKeys.set(norm(a), provider.id);
    }
  }
  const connectorIds = new Set(
    [...curation.connectors, ...curation.internalEngineering].map((c) => c.id)
  );
  const connectorKeys = new Map();
  for (const c of [...curation.connectors, ...curation.internalEngineering])
    for (const key of [c.id, c.name, c.id.split("-")[0]]) connectorKeys.set(norm(key), c.id);
  const connectorDomains = Object.fromEntries(
    Object.entries(providers.connectorApiDomains ?? {}).filter(([k]) => !k.startsWith("_"))
  );
  const hostKeys = new Map();
  for (const adapter of hosts.adapters)
    for (const key of [adapter.id, adapter.host_family].filter(Boolean))
      hostKeys.set(norm(key), adapter.id);
  const secrets = new Set(
    [...read("infra/secrets/registry.yaml").matchAll(/^\s+name:\s*([A-Z0-9_]+)/gm)].map(
      (m) => m[1]
    )
  );
  return { providerKeys, connectorIds, connectorKeys, connectorDomains, hostKeys, secrets };
}

/** Classify one host referenced by `files`. Returns { class, owner } where class "undeclared" fails the gate. */
export function classifyHost(host, files, d) {
  const h = host.toLowerCase();
  const base = baseDomain(h);
  const label = norm(base.split(".")[0]);
  if (INTERNAL.test(h)) return { class: "internal", owner: "spineworkspace" };
  if (EXAMPLE.test(h)) return { class: "example", owner: null };
  if (ASSET.test(h)) return { class: "asset", owner: null };
  const provider = d.providerKeys.get(base) ?? d.providerKeys.get(label);
  if (provider) return { class: "provider", owner: provider };
  const mapped = d.connectorDomains[base];
  if (mapped) return { class: "connector", owner: mapped };
  const connector = d.connectorKeys.get(label);
  if (connector) return { class: "connector", owner: connector };
  for (const file of files) {
    const m = /^packages\/connectors\/src\/[^/]+\/([a-z0-9-]+)\.ts$/.exec(file);
    if (!m) continue;
    const id = [m[1], m[1].split("-")[0]].find((candidate) => d.connectorIds.has(candidate));
    if (id) return { class: "connector", owner: id };
  }
  const aiHost = d.hostKeys.get(label);
  if (aiHost) return { class: "ai-host", owner: aiHost };
  return { class: "undeclared", owner: null };
}

export function isCredentialName(name) {
  return CREDENTIAL.test(name) && !PUBLIC_ENV.test(name);
}

export function scan(files, readFile) {
  const hosts = new Map();
  const env = new Map();
  for (const file of files) {
    if (!SOURCE.test(file) || NOT_RUNTIME.test(file)) continue;
    const server = SERVER_CODE.test(file) && !UI_PACKAGE.test(file);
    const scanEnv = server || /^apps\/[^/]+\//.test(file);
    if (!server && !scanEnv) continue;
    let text;
    try {
      text = readFile(file);
    } catch {
      continue;
    }
    if (server)
      for (const m of text.matchAll(HOST))
        (
          hosts.get(m[1].toLowerCase()) ??
          hosts.set(m[1].toLowerCase(), new Set()).get(m[1].toLowerCase())
        ).add(file);
    for (const m of text.matchAll(ENV)) {
      const name = m[1] ?? m[2];
      if (isCredentialName(name)) (env.get(name) ?? env.set(name, new Set()).get(name)).add(file);
    }
  }
  return { hosts, env };
}

const area = (file) => file.split("/").slice(0, 2).join("/");

export function evaluate({ hosts, env }, d, baseline) {
  const hostRows = [...hosts].map(([host, files]) => ({
    host,
    ...classifyHost(host, [...files], d),
    areas: [...new Set([...files].map(area))].sort(),
    files: files.size,
  }));
  const credentialRows = [...env].map(([name, files]) => ({
    name,
    declared: d.secrets.has(name),
    areas: [...new Set([...files].map(area))].sort(),
    files: files.size,
  }));
  const undeclaredHosts = hostRows
    .filter((r) => r.class === "undeclared")
    .map((r) => r.host)
    .sort();
  const undeclaredCredentials = credentialRows
    .filter((r) => !r.declared)
    .map((r) => r.name)
    .sort();
  const baseHosts = new Set(baseline.hosts ?? []);
  const baseCredentials = new Set(baseline.credentials ?? []);
  return {
    hostRows: hostRows.sort((a, b) => a.host.localeCompare(b.host)),
    credentialRows: credentialRows.sort((a, b) => a.name.localeCompare(b.name)),
    undeclaredHosts,
    undeclaredCredentials,
    newHosts: undeclaredHosts.filter((h) => !baseHosts.has(h)),
    newCredentials: undeclaredCredentials.filter((c) => !baseCredentials.has(c)),
    staleHosts: [...baseHosts].filter((h) => !undeclaredHosts.includes(h)).sort(),
    staleCredentials: [...baseCredentials].filter((c) => !undeclaredCredentials.includes(c)).sort(),
  };
}

export function main(argv = process.argv.slice(2)) {
  const files = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  const d = loadDeclarations();
  let baseline = { hosts: [], credentials: [] };
  try {
    baseline = JSON.parse(read(BASELINE));
  } catch {}
  const result = evaluate(
    scan(files, (f) => read(f)),
    d,
    baseline
  );
  const byClass = result.hostRows.reduce(
    (acc, r) => ({ ...acc, [r.class]: (acc[r.class] ?? 0) + 1 }),
    {}
  );
  const declaredCredentials = result.credentialRows.filter((r) => r.declared).length;
  process.stdout.write(
    `external hosts in server-side code: ${result.hostRows.length} (${Object.entries(byClass)
      .map(([k, v]) => `${k} ${v}`)
      .join(", ")})\n` +
      `credential names read: ${result.credentialRows.length}; declared in the secrets registry: ${declaredCredentials}\n`
  );

  if (argv.includes("--write-baseline")) {
    const next = {
      _note:
        "Undeclared external hosts and credential names at the time the gate was introduced. New ones fail scripts/validate/check-external-coverage.mjs --check; declare an entry in its canonical home, then remove it here. This list only shrinks.",
      hosts: result.undeclaredHosts,
      credentials: result.undeclaredCredentials,
    };
    writeFileSync(join(ROOT, BASELINE), `${JSON.stringify(next, null, 2)}\n`);
    process.stdout.write(
      `wrote ${BASELINE}: ${next.hosts.length} hosts, ${next.credentials.length} credentials\n`
    );
  }

  const jsonIndex = argv.indexOf("--json");
  if (jsonIndex >= 0) {
    writeFileSync(
      argv[jsonIndex + 1],
      `${JSON.stringify({ version: "spine-external-coverage.v1", generatedAt: new Date().toISOString(), hosts: result.hostRows, credentials: result.credentialRows }, null, 2)}\n`
    );
  }

  if (!argv.includes("--check")) {
    for (const h of result.undeclaredHosts) process.stdout.write(`  undeclared host: ${h}\n`);
    return 0;
  }
  const problems = [
    ...result.newHosts.map(
      (h) =>
        `new undeclared host ${h}: declare it in config/providers/provider-registry.json (aliases or connectorApiDomains), the connector curation or the host adapters`
    ),
    ...result.newCredentials.map(
      (c) =>
        `new undeclared credential ${c}: add it to infra/secrets/registry.yaml (name, provider, scope, used_by)`
    ),
    ...result.staleHosts.map(
      (h) => `baseline host ${h} is declared or no longer used: remove it from ${BASELINE}`
    ),
    ...result.staleCredentials.map(
      (c) => `baseline credential ${c} is declared or no longer read: remove it from ${BASELINE}`
    ),
  ];
  if (problems.length) {
    process.stderr.write(`${problems.map((p) => `✗ ${p}`).join("\n")}\n`);
    return 1;
  }
  process.stdout.write(
    `External coverage OK. Baseline still to declare: ${result.undeclaredHosts.length} hosts, ${result.undeclaredCredentials.length} credentials.\n`
  );
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exit(main());
