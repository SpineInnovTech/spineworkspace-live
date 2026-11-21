#!/usr/bin/env node
// Cloudflare Workers rejects redirect: "error" when a Request is built ("Invalid redirect value,
// must be one of follow or manual"). Node and browsers accept it, so unit tests never caught it,
// and every such subrequest failed in production before it was sent (found 2026-11-21).
// Workers code uses redirect: "manual" and treats any non-ok (including 3xx) response as failure.
// apps/vercel-connect runs on Vercel's Node runtime and is not checked.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const roots = ["services", "apps", "packages"];
const skipDirs = new Set(["node_modules", "dist", ".next", ".open-next", ".wrangler", ".turbo", "coverage"]);
const skipPaths = ["apps/vercel-connect"];
const pattern = /redirect\s*:\s*["']error["']/;
const offenders = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const path = join(dir, name);
    const rel = relative(root, path);
    if (skipPaths.some((skip) => rel === skip || rel.startsWith(`${skip}/`))) continue;
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path);
    else if (/\.(ts|tsx|mjs|js)$/.test(name) && !/\.test\.|fixtures/.test(name)) {
      const lines = readFileSync(path, "utf8").split("\n");
      lines.forEach((line, index) => { if (pattern.test(line)) offenders.push(`${rel}:${index + 1}`); });
    }
  }
}
for (const top of roots) walk(join(root, top));
if (offenders.length) {
  console.error(`redirect: "error" is rejected by Cloudflare Workers. Use "manual" and treat non-ok as failure:\n  ${offenders.join("\n  ")}`);
  process.exit(1);
}
console.log("check:workers-redirect-mode: no Workers subrequest uses redirect: \"error\"");
