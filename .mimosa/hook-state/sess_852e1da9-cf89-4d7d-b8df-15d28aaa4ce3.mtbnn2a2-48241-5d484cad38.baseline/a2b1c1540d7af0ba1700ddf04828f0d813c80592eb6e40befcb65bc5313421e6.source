#!/usr/bin/env tsx
/**
 * Canonical runner for Task Management MCP tests.
 *
 * Runs vitest against the task-management service and exits with the
 * test process exit code so CI/cron can treat it as a pass/fail gate.
 *
 * Usage (from repo root):
 *   npx tsx scripts/run-task-management-tests.ts
 *   pnpm exec tsx scripts/run-task-management-tests.ts
 */

import { spawn } from "node:child_process";

const runner = "vitest";
const args = ["run", "services/task-management"];

const child = spawn(runner, args, {
  stdio: "inherit",
  env: { ...process.env },
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});

child.on("error", (err) => {
  console.error(`[run-task-management-tests] Failed to start ${runner}:`, err);
  process.exit(1);
});
