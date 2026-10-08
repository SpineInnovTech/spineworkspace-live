#!/usr/bin/env node
/**
 * vault-get — fetch a secret from Infisical (project/env/path from config YAML + SPINE_ENV).
 * Delegates to scripts/vault-get.ts. Set SPINE_ENV when not using default merge.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const r = spawnSync("pnpm", ["exec", "tsx", join(dir, "vault-get.ts"), ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
  cwd: join(dir, ".."),
});
process.exit(r.status ?? 1);
