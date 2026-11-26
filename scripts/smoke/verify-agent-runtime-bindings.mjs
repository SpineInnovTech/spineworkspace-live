#!/usr/bin/env node
/**
 * verify-agent-runtime-bindings.mjs — iw-agent-runtime env-binding coverage gate.
 *
 * Ensures default, test, and prod declare the service bindings Twin requires
 * for C13 historical recall (CONTINUITY) and core ecosystem calls.
 *
 * Run: node scripts/smoke/verify-agent-runtime-bindings.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WRANGLER = join(root, "services", "iw-agent-runtime", "wrangler.toml");

const REQUIRED_SERVICES = [
  "INTELLIGENCE",
  "PIPELINE",
  "CONTINUITY",
  "CONNECTOR",
  "KNOWLEDGE",
];

function parseServices(file) {
  const declared = { default: {}, test: {}, prod: {} };
  let env = "default";
  let section = null;
  let curBinding = null;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    const block = line.match(/^\[\[(?:env\.([\w-]+)\.)?(\w+)\]\]$/);
    if (block) {
      env = block[1] || "default";
      section = block[2];
      curBinding = null;
      continue;
    }
    const envHead = line.match(/^\[env\.([\w-]+)\]$/);
    if (envHead) {
      env = envHead[1];
      section = null;
      curBinding = null;
      continue;
    }
    if (/^\[[\w-]+\]$/.test(line) && !line.startsWith("[[")) {
      env = "default";
      section = line.slice(1, -1);
      curBinding = null;
      continue;
    }
    if (line.startsWith("#") || line.startsWith("//")) continue;
    if (section === "services" && env in declared) {
      const b = line.match(/^binding\s*=\s*"([^"]+)"/);
      const s = line.match(/^service\s*=\s*"([^"]+)"/);
      if (b) curBinding = b[1];
      else if (s && curBinding !== null) {
        declared[env][curBinding] = s[1];
        curBinding = null;
      }
    }
  }
  return declared;
}

function hasAiBinding(file, env) {
  const text = readFileSync(file, "utf8");
  if (env === "default") {
    return /\n\[ai\]\s*\n/.test(text) || /\n\[ai\]\r?\n/.test(text);
  }
  return text.includes(`[env.${env}.ai]`);
}

const declared = parseServices(WRANGLER);
const envs = ["default", "test", "prod"];
let fail = 0;

console.log("=== verify:agent-runtime-bindings ===\n");

for (const env of envs) {
  const missing = REQUIRED_SERVICES.filter((b) => !declared[env][b]);
  const aiOk = hasAiBinding(WRANGLER, env);
  const ok = missing.length === 0 && aiOk;
  if (!ok) fail += 1;
  console.log(`[${env}] ${ok ? "PASS" : "FAIL"}`);
  if (missing.length > 0) {
    console.log(`  missing services: ${missing.join(", ")}`);
  }
  if (!aiOk) {
    console.log("  missing AI binding");
  }
  for (const binding of REQUIRED_SERVICES) {
    if (declared[env][binding]) {
      console.log(`  ${binding} -> ${declared[env][binding]}`);
    }
  }
  console.log("");
}

if (fail > 0) {
  console.error(`FAIL: ${fail} environment(s) missing required iw-agent-runtime bindings`);
  process.exit(1);
}

console.log("PASS: all environments declare required Twin service bindings + AI");
process.exit(0);
