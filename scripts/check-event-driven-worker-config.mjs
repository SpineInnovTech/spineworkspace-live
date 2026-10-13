#!/usr/bin/env node
// Cloudflare runtime policy: provider webhooks, queues, and durable event messages;
// no global Worker cron polling for canonical Spine Workspace build targets.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function activeCronDeclarations(config) {
  return config.split(/\r?\n/).flatMap((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) return [];
    const m = line.match(/^\s*["\']?crons["\']?\s*[:=]\s*(.*)$/);
    if (!m) return [];
    const value = m[1].replace(/\s+#.*$/, "").trim();
    return value === "[]" ? [] : [index + 1];
  });
}

export function validateEventDrivenWorkerConfig(config, filePath = "wrangler") {
  const lines = activeCronDeclarations(config);
  return lines.map(line => `${filePath}:${line}: active cron trigger forbidden; wire an authenticated webhook, queue or domain event instead`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error("Usage: node scripts/check-event-driven-worker-config.mjs <wrangler.toml|wrangler.jsonc> [...]");
    process.exitCode = 2;
  } else {
    const errors = files.flatMap(file => validateEventDrivenWorkerConfig(readFileSync(file, "utf8"), file));
    errors.forEach(error => console.error(error));
    if (errors.length) process.exitCode = 1;
    else console.log(`Event-driven Worker configuration verified (${files.length} configuration files, no active crons)`);
  }
}
