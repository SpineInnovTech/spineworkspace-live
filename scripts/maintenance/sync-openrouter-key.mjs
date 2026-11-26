#!/usr/bin/env node
/**
 * Synchronize host-connected model keys (OpenAI/ChatGPT, Grok/xAI, Google Gemini, OpenRouter)
 * from Infisical into local Worker .dev.vars files.
 * Zero-leakage: Secret values are never printed to stdout, stderr, or logs.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));

const TARGET_SERVICES = [
  "services/intelligence",
  "services/iw-agent-runtime",
  "services/knowledge",
  "services/pipeline",
];

const SECRET_NAMES = [
  "OPENAI_API_KEY",
  "XAI_API_KEY",
  "GOOGLE_API_KEY",
  "OPENROUTER_API_KEY",
];

function fetchKeyFromInfisical(secretName) {
  try {
    const stdout = execFileSync(
      "/opt/homebrew/bin/infisical",
      [
        "secrets",
        "get",
        secretName,
        "--projectId=6b21acb7-79c9-48bf-82e7-bf1a4dc9c031",
        "--env=prod",
        "--output=json",
      ],
      { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }
    );
    const parsed = JSON.parse(stdout);
    const secretObj = Array.isArray(parsed) ? parsed[0] : parsed;
    const key = secretObj?.secretValue;
    if (!key || typeof key !== "string" || key.trim().length === 0) {
      return null;
    }
    return key.trim();
  } catch {
    return null;
  }
}

function updateDevVars(serviceRelPath, secretsMap) {
  const devVarsPath = resolve(ROOT, serviceRelPath, ".dev.vars");
  let content = "";
  if (existsSync(devVarsPath)) {
    content = readFileSync(devVarsPath, "utf8");
  }

  let lines = content.split("\n");
  for (const [keyName, value] of Object.entries(secretsMap)) {
    if (!value) continue;
    lines = lines.filter((line) => !line.startsWith(`${keyName}=`));
    lines.push(`${keyName}=${value}`);
  }
  const newContent = lines.filter((l, i, arr) => l.length > 0 || i < arr.length - 1).join("\n") + "\n";

  writeFileSync(devVarsPath, newContent, { encoding: "utf8", mode: 0o600 });
}

try {
  const secretsMap = {};
  for (const name of SECRET_NAMES) {
    const val = fetchKeyFromInfisical(name);
    if (val) {
      secretsMap[name] = val;
    }
  }

  const fetchedKeys = Object.keys(secretsMap);
  let updatedCount = 0;
  for (const svc of TARGET_SERVICES) {
    updateDevVars(svc, secretsMap);
    updatedCount++;
  }
  console.log(`[sync-host-keys] Successfully bound [${fetchedKeys.join(", ")}] from Infisical to ${updatedCount} services.`);
} catch (err) {
  console.error(`[sync-host-keys] Error: ${err.message}`);
  process.exit(1);
}
