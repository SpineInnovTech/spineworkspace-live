#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const result = spawnSync(
  "pnpm",
  ["exec", "vitest", "run", "lib/public-surface-ownership.test.ts"],
  { cwd: root, stdio: "inherit", shell: true },
);
process.exit(result.status ?? 1);
