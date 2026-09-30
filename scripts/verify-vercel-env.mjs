#!/usr/bin/env node

/**
 * Deployment environment validator.
 *
 * Prints variable names only. Never logs values.
 *
 * Usage:
 *   node scripts/verify-vercel-env.mjs
 *   VERCEL_REQUIRED_ENV=A,B,C node scripts/verify-vercel-env.mjs
 *   node scripts/verify-vercel-env.mjs --contract deployment/env/go-live.json --env production
 */

import { readFileSync, existsSync } from "node:fs";

function parseArgs() {
  const args = process.argv.slice(2);
  let contractPath = process.env.VERCEL_ENV_CONTRACT;
  let envName = process.env.VERCEL_ENV_NAME || "production";
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--contract" && args[i + 1]) {
      contractPath = args[i + 1];
      i++;
    }
    if (args[i] === "--env" && args[i + 1]) {
      envName = args[i + 1];
      i++;
    }
  }
  return { contractPath, envName };
}

function loadRequired(contractPath, envName) {
  if (contractPath && existsSync(contractPath)) {
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    const env = contract.environments?.[envName];
    if (env?.required) return env.required;
    throw new Error(`No "${envName}" environment found in ${contractPath}`);
  }
  const required = (process.env.VERCEL_REQUIRED_ENV || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  return required;
}

const { contractPath, envName } = parseArgs();
const required = loadRequired(contractPath, envName);

const missing = required.filter((key) => !process.env[key]);

console.log("SpineWorkspace deployment environment check");
if (contractPath) console.log(`Contract: ${contractPath}`);
console.log(`Environment: ${envName}`);
console.log(`Required variables: ${required.length}`);

if (missing.length) {
  console.error("Missing variables:");
  for (const key of missing) console.error(`- ${key}`);
  process.exit(1);
}

console.log("Environment contract satisfied.");
