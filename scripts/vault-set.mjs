#!/usr/bin/env node
/** Delegates to scripts/vault-set.ts (Infisical target from config YAML + SPINE_ENV). */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const r = spawnSync("pnpm", ["exec", "tsx", join(dir, "vault-set.ts")], {
  stdio: "inherit",
  env: process.env,
  cwd: join(dir, ".."),
});
process.exit(r.status ?? 1);
