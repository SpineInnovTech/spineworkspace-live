#!/usr/bin/env node
/**
 * One Wrangler configuration reader for the release tooling.
 *
 * TOML and JSONC are both first-class: services ship `wrangler.toml`, applications ship `wrangler.jsonc`. The
 * release scripts used format-specific greps and awk, so every JSONC unit failed checks its TOML neighbours
 * passed. This module is the single parser, using `smol-toml` for TOML and JSON with comment stripping for JSONC.
 *
 * Wrangler semantics respected here:
 * - an environment inherits the top-level `main`, `assets`, `vars` and every binding array, and overrides them
 *   only where it declares its own;
 * - `name` is per environment, and a top-level name is the default/development identity;
 * - routes are per environment with no inheritance.
 *
 *   node scripts/release/wrangler-config.mjs <config> <environment>   prints {name, entry, routes, bindings}
 */
import { readFileSync } from "node:fs";
import { parse as parseToml } from "smol-toml";

const BINDING_KEYS = [
  "services",
  "d1_databases",
  "kv_namespaces",
  "r2_buckets",
  "queues",
  "durable_objects",
  "vectorize",
  "ai",
  "hyperdrive",
  "analytics_engine_datasets",
];

/** Strip // and /* *\/ comments outside strings, plus trailing commas, so JSONC parses as JSON. */
export function stripJsonc(text) {
  let out = "";
  let inString = false;
  let inLine = false;
  let inBlock = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (inLine) {
      if (ch === "\n") { inLine = false; out += ch; }
      continue;
    }
    if (inBlock) {
      if (ch === "*" && next === "/") { inBlock = false; i += 1; }
      continue;
    }
    if (inString) {
      out += ch;
      if (ch === "\\") { out += next ?? ""; i += 1; continue; }
      if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') { inString = true; out += ch; continue; }
    if (ch === "/" && next === "/") { inLine = true; i += 1; continue; }
    if (ch === "/" && next === "*") { inBlock = true; i += 1; continue; }
    out += ch;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

export function parseConfig(text, file = "wrangler.toml") {
  if (file.endsWith(".jsonc") || file.endsWith(".json")) return JSON.parse(stripJsonc(text));
  return parseToml(text);
}

export function readWranglerConfig(file) {
  return parseConfig(readFileSync(file, "utf8"), file);
}

function environmentBlock(config, environment) {
  if (!environment || environment === "dev") return {};
  return (config.env ?? {})[environment] ?? {};
}

/** The Worker name for an environment; falls back to the top-level name only for dev. */
export function workerName(config, environment) {
  const block = environmentBlock(config, environment);
  if (block.name) return block.name;
  if (!environment || environment === "dev") return config.name ?? null;
  return null;
}

export function entryPoint(config) {
  return config.main ?? null;
}

/** Routes are per environment; Wrangler does not inherit them. */
export function routes(config, environment) {
  const block = environmentBlock(config, environment);
  return block.routes ?? config.routes ?? [];
}

/** Bindings inherit from the top level and are overridden per array type by the environment. */
export function bindings(config, environment) {
  const block = environmentBlock(config, environment);
  const merged = {};
  for (const key of BINDING_KEYS) {
    const inherited = Array.isArray(config[key]) ? config[key] : config[key] ? [config[key]] : [];
    const own = Array.isArray(block[key]) ? block[key] : block[key] ? [block[key]] : [];
    merged[key] = own.length ? own : inherited;
  }
  return merged;
}

export function vars(config, environment) {
  return { ...(config.vars ?? {}), ...(environmentBlock(config, environment).vars ?? {}) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2).filter((a) => a !== "--name");
  const [file, environment = "dev"] = args;
  if (!file) process.exit(2);
  const config = readWranglerConfig(file);
  if (process.argv.includes("--name")) {
    process.stdout.write(workerName(config, environment) ?? "");
    process.exit(0);
  }
  process.stdout.write(JSON.stringify({ name: workerName(config, environment), entry: entryPoint(config), routes: routes(config, environment), bindings: bindings(config, environment) }, null, 2));
}
